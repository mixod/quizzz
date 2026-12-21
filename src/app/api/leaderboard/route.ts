import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const period = new URL(request.url).searchParams.get("period") ?? "global";
  if (!["global", "weekly", "monthly"].includes(period)) return NextResponse.json({ error: "Invalid leaderboard period." }, { status: 400 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ players: [] });
  const now = new Date();
  const from = period === "weekly" ? new Date(now.getTime() - 7 * 86400_000) : period === "monthly" ? new Date(now.getTime() - 30 * 86400_000) : undefined;
  try {
    const scores = await prisma.quizAttempt.groupBy({
      by: ["userId"],
      where: from ? { createdAt: { gte: from } } : undefined,
      _sum: { score: true },
      _count: { id: true },
      _avg: { percentage: true },
      orderBy: { _sum: { score: "desc" } },
      take: 50,
    });
    const users = await prisma.user.findMany({
      where: { id: { in: scores.map((score) => score.userId) } },
      select: { id: true, username: true, name: true, image: true },
    });
    const byId = new Map(users.map((user) => [user.id, user]));
    const players = scores.flatMap((score, index) => {
      const user = byId.get(score.userId);
      return user ? [{ rank: index + 1, ...user, points: score._sum.score ?? 0, quizzes: score._count.id, average: Math.round(score._avg.percentage ?? 0) }] : [];
    });
    return NextResponse.json({ players });
  } catch (error) {
    console.error("Leaderboard lookup failed.", error);
    return NextResponse.json({ error: "Leaderboard is temporarily unavailable." }, { status: 503 });
  }
}
