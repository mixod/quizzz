import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { categories } from "@/lib/categories";
import { questionBank } from "@/lib/question-bank";
import type { Difficulty, QuizQuestion } from "@/lib/question-bank";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { sealQuizSession } from "@/lib/quiz-session";

const schema = z.object({
  category: z.string().optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  count: z.number().int().min(5).max(20).default(10),
  challengeId: z.string().min(1).max(100).optional(),
  quizId: z.string().min(1).max(100).optional(),
});

function shuffle<T>(values: T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function shuffleQuestion(question: QuizQuestion, databaseId?: string) {
  const options = shuffle(question.options);
  const correctOption = (["A", "B", "C", "D"] as const)[options.indexOf(question.options[["A", "B", "C", "D"].indexOf(question.correctOption)])];
  return { ...question, id: databaseId ?? question.id, databaseId, options: options as QuizQuestion["options"], correctOption };
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`quiz-start:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Quiz limit reached. Try again in a minute." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid quiz settings." }, { status: 400 });

  const { category: categorySlug, difficulty, count, challengeId, quizId: requestedQuizId } = parsed.data;
  let category: { slug: string; name: string } | undefined = categorySlug
    ? categories.find((item) => item.slug === categorySlug)
    : undefined;

  let selected: Array<{ question: QuizQuestion; databaseId?: string }> = [];
  let quizId = `local-${category?.slug ?? "mixed"}`;
  let activeChallengeId: string | undefined;
  if (process.env.DATABASE_URL) {
    try {
      const challenge = challengeId ? await prisma.challenge.findFirst({
        where: { id: challengeId, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
        include: { quiz: { include: { category: true } } },
      }) : null;
      if (challengeId && !challenge) return NextResponse.json({ error: "This challenge is no longer active." }, { status: 404 });
      if (challengeId && requestedQuizId) return NextResponse.json({ error: "Choose either a challenge or a quiz." }, { status: 400 });
      if (categorySlug && !category) {
        const databaseCategory = await prisma.category.findUnique({ where: { slug: categorySlug }, select: { slug: true, name: true } });
        if (!databaseCategory) return NextResponse.json({ error: "Category not found." }, { status: 404 });
        category = databaseCategory;
      }
      if (challenge) {
        activeChallengeId = challenge.id;
        category = { slug: challenge.quiz.category.slug, name: challenge.quiz.category.name };
        quizId = challenge.quiz.id;
      }
      const quizCandidates = await prisma.quiz.findMany({
        where: {
          ...(activeChallengeId ? { id: quizId } : requestedQuizId ? { id: requestedQuizId } : {}),
          ...(category ? { category: { slug: category.slug } } : {}),
        },
        include: {
          category: { select: { slug: true, name: true } },
          questions: { where: { difficulty } },
        },
      });
      const availableQuizzes = quizCandidates.filter((candidate) => candidate.questions.length > 0);
      if (requestedQuizId && !quizCandidates.length) return NextResponse.json({ error: "Quiz not found in this category." }, { status: 404 });
      const chosenQuiz = availableQuizzes[Math.floor(Math.random() * availableQuizzes.length)];
      if (chosenQuiz) {
        quizId = chosenQuiz.id;
        category = { slug: chosenQuiz.category.slug, name: chosenQuiz.category.name };
      }
      selected = shuffle(chosenQuiz?.questions ?? []).slice(0, count).map((question) => ({
        question: {
          id: question.id,
          category: category?.name ?? "Music Mix",
          difficulty: question.difficulty as Difficulty,
          questionText: question.questionText,
          options: [question.optionA, question.optionB, question.optionC, question.optionD],
          correctOption: question.correctOption as QuizQuestion["correctOption"],
          explanation: question.explanation,
        },
        databaseId: question.id,
      }));
    } catch (error) {
      console.error("Quiz question lookup failed.", error);
      return NextResponse.json({ error: "The quiz database is temporarily unavailable." }, { status: 503 });
    }
  } else {
    if (categorySlug && !category) return NextResponse.json({ error: "Category not found." }, { status: 404 });
    selected = shuffle(questionBank
      .filter((question) => question.difficulty === difficulty && (!category || question.category === category.name))
      .map((question) => ({ question })))
      .slice(0, count);
  }
  if (selected.length === 0) {
    return NextResponse.json({ error: "No questions match these settings. Try another category or difficulty." }, { status: 422 });
  }

  let userId: string | undefined;
  try {
    userId = (await getSessionUser())?.id;
  } catch (error) {
    console.error("Could not associate quiz with user.", error);
  }
  const runId = randomUUID();
  const startedAt = Date.now();
  const expiresAt = startedAt + 60 * 60 * 1000;
  if (process.env.DATABASE_URL) {
    try {
      await prisma.quizRun.create({
        data: {
          id: runId,
          quizId,
          userId,
          challengeId: activeChallengeId,
          expiresAt: new Date(expiresAt),
        },
      });
    } catch (error) {
      console.error("Quiz run registration failed.", error);
      return NextResponse.json({ error: "Could not create a secure quiz session." }, { status: 503 });
    }
  }
  const shuffledQuestions = selected.map(({ question, databaseId }) => ({
    ...shuffleQuestion(question, databaseId),
    ...(databaseId ? { databaseId } : {}),
  }));
  const sessionId = sealQuizSession({
    runId,
    quizId,
    category: category?.name ?? "Music Mix",
    difficulty: difficulty as Difficulty,
    startedAt,
    expiresAt,
    challengeId: activeChallengeId,
    questions: shuffledQuestions,
    userId,
  });
  const publicQuestions = shuffledQuestions.map((shuffled) => {
    return {
      id: shuffled.id,
      category: shuffled.category,
      questionText: shuffled.questionText,
      options: shuffled.options,
    };
  });
  return NextResponse.json({ sessionId, category: category?.name ?? "Music Mix", difficulty, questions: publicQuestions });
}
