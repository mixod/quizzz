import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const [users, quizzes, questions, attempts, average] = await Promise.all([
      prisma.user.count(),
      prisma.quiz.count(),
      prisma.question.count(),
      prisma.quizAttempt.count(),
      prisma.quizAttempt.aggregate({ _avg: { percentage: true } }),
    ]);
    return NextResponse.json({ users, quizzes, questions, attempts, averageScore: Math.round(average._avg.percentage ?? 0) });
  } catch (error) {
    console.error("Admin statistics lookup failed.", error);
    return NextResponse.json({ error: "Statistics are temporarily unavailable." }, { status: 503 });
  }
}
