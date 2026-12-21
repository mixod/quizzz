import { NextResponse } from "next/server";
import { z } from "zod";
import { openQuizSession } from "@/lib/quiz-session";
import { sealSharedResult } from "@/lib/share-result";
import { isLocalQuizRunCompleted } from "@/lib/quiz-run-state";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  sessionId: z.string().min(40).max(32_000),
  answers: z.record(z.string(), z.enum(["A", "B", "C", "D"]).nullable()),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid share request." }, { status: 400 });
  try {
    const session = openQuizSession(parsed.data.sessionId);
    if (process.env.DATABASE_URL) {
      try {
        const run = await prisma.quizRun.findUnique({ where: { id: session.runId }, select: { completedAt: true } });
        if (!run?.completedAt) return NextResponse.json({ error: "Finish your quiz before sharing its result." }, { status: 409 });
      } catch (error) {
        console.error("Share link session lookup failed.", error);
        return NextResponse.json({ error: "Could not verify this quiz result." }, { status: 503 });
      }
    } else if (!isLocalQuizRunCompleted(session.runId)) {
      return NextResponse.json({ error: "Finish your quiz before sharing its result." }, { status: 409 });
    }
    const review = session.questions.map((question) => {
      const selectedOption = parsed.data.answers[question.id] ?? null;
      return {
        id: question.id,
        questionText: question.questionText,
        options: question.options,
        selectedOption,
        correctOption: question.correctOption,
        correct: selectedOption === question.correctOption,
        explanation: question.explanation,
      };
    });
    const score = review.filter((answer) => answer.correct).length;
    const result = sealSharedResult({
      category: session.category,
      difficulty: session.difficulty,
      score,
      totalQuestions: review.length,
      percentage: Math.round(score / review.length * 100),
      timeTaken: Math.min(3600, Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000))),
      review,
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });
    return NextResponse.json({ token: result });
  } catch {
    return NextResponse.json({ error: "This quiz has expired. Start a new quiz to share a result." }, { status: 400 });
  }
}
