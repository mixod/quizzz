import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Please log in to view your profile." }, { status: 401 });
    const [attempts, aggregate, rank] = await Promise.all([
      prisma.quizAttempt.findMany({
        where: { userId: user.id },
        include: { quiz: { include: { category: { select: { name: true } } } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.quizAttempt.aggregate({ where: { userId: user.id }, _count: true, _avg: { percentage: true }, _max: { percentage: true } }),
      prisma.quizAttempt.groupBy({ by: ["userId"], _sum: { score: true }, orderBy: { _sum: { score: "desc" } } }),
    ]);
    return NextResponse.json({
      user,
      stats: {
        totalQuizzes: aggregate._count,
        averageScore: Math.round(aggregate._avg.percentage ?? 0),
        highestScore: Math.round(aggregate._max.percentage ?? 0),
        rank: rank.findIndex((entry) => entry.userId === user.id) + 1 || null,
      },
      attempts: attempts.map((attempt) => ({
        id: attempt.id,
        title: attempt.quiz.title,
        category: attempt.quiz.category.name,
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        createdAt: attempt.createdAt,
      })),
    });
  } catch (error) {
    console.error("Profile lookup failed.", error);
    return NextResponse.json({ error: "Profile data is temporarily unavailable." }, { status: 503 });
  }
}
