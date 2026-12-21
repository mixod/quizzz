import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ leaders: [], activity: [] });
  try {
    const scores = await prisma.quizAttempt.groupBy({
      by: ["userId"],
      _sum: { score: true },
      _count: { id: true },
      orderBy: { _sum: { score: "desc" } },
      take: 3,
    });
    const [users, recent] = await Promise.all([
      prisma.user.findMany({
        where: { id: { in: scores.map((score) => score.userId) } },
        select: { id: true, username: true, name: true, image: true },
      }),
      prisma.quizAttempt.findMany({
        include: {
          user: { select: { username: true, name: true } },
          quiz: { select: { title: true, category: { select: { name: true } } } },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);
    const byId = new Map(users.map((user) => [user.id, user]));
    const leaders = scores.flatMap((score, index) => {
      const user = byId.get(score.userId);
      return user ? [{ rank: index + 1, ...user, points: score._sum.score ?? 0, quizzes: score._count.id }] : [];
    });
    const activity = recent.map((attempt) => ({
      id: attempt.id,
      name: attempt.user.name,
      username: attempt.user.username,
      quiz: attempt.quiz.title,
      category: attempt.quiz.category.name,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      createdAt: attempt.createdAt,
    }));
    return NextResponse.json({ leaders, activity });
  } catch (error) {
    console.error("Community activity lookup failed.", error);
    return NextResponse.json({ error: "Community activity is temporarily unavailable." }, { status: 503 });
  }
}
