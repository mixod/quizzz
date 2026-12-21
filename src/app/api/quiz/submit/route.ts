import { NextResponse } from "next/server";
import { z } from "zod";
import { openQuizSession } from "@/lib/quiz-session";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { completeLocalQuizRun } from "@/lib/quiz-run-state";
import type { QuizSession } from "@/lib/quiz-session";

const schema = z.object({
  sessionId: z.string().min(40).max(32_000),
  answers: z.record(z.string(), z.enum(["A", "B", "C", "D"]).nullable()),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`quiz-submit:${ip}`, 60, 60_000)) {
    return NextResponse.json({ error: "Too many submissions. Try again shortly." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid quiz submission." }, { status: 400 });
  let session: QuizSession;
  try {
    session = openQuizSession(parsed.data.sessionId);
  } catch {
    return NextResponse.json({ error: "This quiz has expired or is invalid. Start a new quiz." }, { status: 400 });
  }

  const answers = session.questions.map((question) => {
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
  const score = answers.filter((answer) => answer.correct).length;
  const totalQuestions = answers.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const timeTaken = Math.min(3600, Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000)));

  if (process.env.DATABASE_URL && !session.quizId.startsWith("local-")) {
    try {
      let alreadySubmitted = false;
      await prisma.$transaction(async (transaction) => {
        const now = new Date();
        const run = await transaction.quizRun.findUnique({ where: { id: session.runId } });
        if (!run || run.completedAt || run.expiresAt <= now || run.quizId !== session.quizId || run.userId !== (session.userId ?? null)) {
          alreadySubmitted = true;
          return;
        }
        const consumed = await transaction.quizRun.updateMany({
          where: { id: session.runId, completedAt: null, expiresAt: { gt: now } },
          data: { completedAt: now },
        });
        if (consumed.count !== 1) {
          alreadySubmitted = true;
          return;
        }
        if (session.userId) {
          await transaction.quizAttempt.create({
            data: {
              userId: session.userId,
              quizId: session.quizId,
              score,
              totalQuestions,
              percentage,
              timeTaken,
              answers: {
                create: answers.map((answer) => ({
                  questionId: answer.id,
                  selectedOption: answer.selectedOption,
                  isCorrect: answer.correct,
                })),
              },
            },
          });
        }
        if (session.userId && session.challengeId) {
          const challenge = await transaction.challenge.findFirst({
            where: {
              id: session.challengeId,
              startDate: { lte: new Date(session.startedAt) },
              endDate: { gte: new Date(session.startedAt) },
            },
          });
          if (challenge) {
            const existing = await transaction.userChallenge.findUnique({
              where: { userId_challengeId: { userId: session.userId, challengeId: challenge.id } },
            });
            if (!existing) {
              await transaction.userChallenge.create({
                data: { userId: session.userId, challengeId: challenge.id, score, completedAt: new Date() },
              });
            } else if (score > existing.score) {
              await transaction.userChallenge.update({
                where: { id: existing.id },
                data: { score, completedAt: new Date() },
              });
            }
          }
        }
      });
      if (alreadySubmitted) return NextResponse.json({ error: "This quiz has already been submitted." }, { status: 409 });
    } catch (error) {
      console.error("Could not save quiz attempt.", error);
      return NextResponse.json({ error: "Your result was calculated but could not be saved." }, { status: 503 });
    }
  } else if (!completeLocalQuizRun(session.runId, session.expiresAt)) {
    return NextResponse.json({ error: "This quiz has already been submitted." }, { status: 409 });
  }
  return NextResponse.json({
    score,
    totalQuestions,
    percentage,
    timeTaken,
    category: session.category,
    difficulty: session.difficulty,
    review: answers,
  });
}
