import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { categories as localCategories } from "@/lib/categories";
import { questionBank } from "@/lib/question-bank";

export async function GET(request: Request) {
  const type = new URL(request.url).searchParams.get("type");
  if (type === "daily") {
    try {
      let available: Array<{ slug: string; name: string; count: number }> = localCategories.map((category) => ({
        slug: category.slug,
        name: category.name,
        count: questionBank.filter((question) => question.category === category.name && question.difficulty === "MEDIUM").length,
      }));
      if (process.env.DATABASE_URL) {
        const saved = await prisma.category.findMany({
          include: { quizzes: { select: { questions: { where: { difficulty: "MEDIUM" }, select: { id: true } } } } },
          orderBy: { name: "asc" },
        });
        available = saved.map((category) => ({
          slug: category.slug,
          name: category.name,
          count: category.quizzes.reduce((total, quiz) => total + quiz.questions.length, 0),
        }));
      }
      if (available.length === 0) return NextResponse.json({ challenge: null });
      const dayIndex = Math.floor(Date.now() / 86_400_000);
      const daily = available[dayIndex % available.length];
      return NextResponse.json({
        challenge: {
          id: null,
          title: "Today's listening pick",
          description: `A fresh medium-level round from ${daily.name}. Keep your Nepali music memory in tune.`,
          category: daily.name,
          categorySlug: daily.slug,
          participants: 0,
          endsAt: new Date(Math.floor(Date.now() / 86_400_000) * 86_400_000 + 86_400_000),
          questionCount: daily.count,
        },
      });
    } catch (error) {
      console.error("Daily quiz lookup failed.", error);
      return NextResponse.json({ error: "The daily quiz is temporarily unavailable." }, { status: 503 });
    }
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      challenge: {
        id: null,
        title: "This Week in Nepali Folk",
        description: "A week of folk sounds, instruments, and stories. Take the challenge and share your score.",
        category: "Nepali Folk Music",
        categorySlug: "nepali-folk-music",
        participants: 0,
        endsAt: null,
        questionCount: questionBank.filter((question) => question.category === "Nepali Folk Music" && question.difficulty === "MEDIUM").length,
      },
    });
  }
  try {
    const now = new Date();
    const challenge = await prisma.challenge.findFirst({
      where: { startDate: { lte: now }, endDate: { gte: now } },
      include: { quiz: { include: { category: true, questions: { where: { difficulty: "MEDIUM" }, select: { id: true } } } }, _count: { select: { participants: true } } },
      orderBy: { startDate: "desc" },
    });
    if (!challenge) return NextResponse.json({ challenge: null });
    return NextResponse.json({
      challenge: {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        category: challenge.quiz.category.name,
        categorySlug: challenge.quiz.category.slug,
        participants: challenge._count.participants,
        endsAt: challenge.endDate,
        questionCount: challenge.quiz.questions.length,
      },
    });
  } catch (error) {
    console.error("Challenge lookup failed.", error);
    return NextResponse.json({ error: "Challenge details are temporarily unavailable." }, { status: 503 });
  }
}
