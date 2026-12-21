import { NextResponse } from "next/server";
import { z } from "zod";
import { openQuizSession } from "@/lib/quiz-session";
import { isLocalQuizRunCompleted } from "@/lib/quiz-run-state";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  sessionId: z.string().min(40).max(32_000),
  questionId: z.string().min(1).max(200),
  selectedOption: z.enum(["A", "B", "C", "D"]),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`quiz-check:${ip}`, 100, 60_000)) {
    return NextResponse.json({ error: "Too many answer checks. Take a short pause and try again." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Select an answer before checking it." }, { status: 400 });
  try {
    const session = openQuizSession(parsed.data.sessionId);
    if (process.env.DATABASE_URL) {
      try {
        const run = await prisma.quizRun.findUnique({ where: { id: session.runId }, select: { completedAt: true, expiresAt: true } });
        if (!run || run.completedAt || run.expiresAt <= new Date()) {
          return NextResponse.json({ error: "This quiz has already been submitted or expired." }, { status: 409 });
        }
      } catch (error) {
        console.error("Quiz run validation failed.", error);
        return NextResponse.json({ error: "The quiz session is temporarily unavailable." }, { status: 503 });
      }
    } else if (isLocalQuizRunCompleted(session.runId)) {
      return NextResponse.json({ error: "This quiz has already been submitted." }, { status: 409 });
    }
    const question = session.questions.find((item) => item.id === parsed.data.questionId);
    if (!question) return NextResponse.json({ error: "Question not found in this quiz." }, { status: 404 });
    return NextResponse.json({
      correct: parsed.data.selectedOption === question.correctOption,
      correctOption: question.correctOption,
      correctAnswer: question.options[["A", "B", "C", "D"].indexOf(question.correctOption)],
      explanation: question.explanation,
    });
  } catch {
    return NextResponse.json({ error: "This quiz has expired. Start a new round." }, { status: 400 });
  }
}
