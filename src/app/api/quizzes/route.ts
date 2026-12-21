import { NextResponse } from "next/server";
import { categories } from "@/lib/categories";
import { questionBank } from "@/lib/question-bank";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const query = search.get("q")?.trim().slice(0, 100) ?? "";
  const categorySlug = search.get("category") ?? "";
  const difficulty = search.get("difficulty") ?? "";
  const sort = search.get("sort") ?? "popular";
  if (difficulty && !["EASY", "MEDIUM", "HARD"].includes(difficulty)) {
    return NextResponse.json({ error: "Invalid difficulty." }, { status: 400 });
  }
  if (!["popular", "newest", "highest-rated", "most-played"].includes(sort)) {
    return NextResponse.json({ error: "Invalid sort order." }, { status: 400 });
  }
  try {
    if (process.env.DATABASE_URL) {
      let userId: string | undefined;
      try {
        userId = (await getSessionUser())?.id;
      } catch (error) {
        console.error("Quiz catalog session lookup failed.", error);
      }
      const quizzes = await prisma.quiz.findMany({
        where: {
          ...(categorySlug ? { category: { slug: categorySlug } } : {}),
          ...(difficulty ? { questions: { some: { difficulty: difficulty as "EASY" | "MEDIUM" | "HARD" } } } : {}),
          ...(query ? {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
              { category: { name: { contains: query, mode: "insensitive" } } },
              { questions: { some: { questionText: { contains: query, mode: "insensitive" } } } },
              { questions: { some: { optionA: { contains: query, mode: "insensitive" } } } },
              { questions: { some: { optionB: { contains: query, mode: "insensitive" } } } },
              { questions: { some: { optionC: { contains: query, mode: "insensitive" } } } },
              { questions: { some: { optionD: { contains: query, mode: "insensitive" } } } },
            ],
          } : {}),
        },
        include: {
          category: { select: { name: true, slug: true } },
          _count: { select: { attempts: true, questions: true } },
          ratings: { select: { rating: true, userId: true } },
        },
      });
      const cards = quizzes.map((quiz) => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        category: quiz.category,
        difficulty: difficulty || "MIXED",
        questions: quiz._count.questions,
        plays: quiz._count.attempts,
        rating: quiz.ratings.length
          ? Math.round((quiz.ratings.reduce((sum, rating) => sum + rating.rating, 0) / quiz.ratings.length) * 10) / 10
          : null,
        userRating: userId ? quiz.ratings.find((rating) => rating.userId === userId)?.rating ?? null : null,
        createdAt: quiz.createdAt,
      }));
      cards.sort((a, b) => sort === "newest" ? b.createdAt.getTime() - a.createdAt.getTime()
        : sort === "highest-rated" ? (b.rating ?? -1) - (a.rating ?? -1)
          : b.plays - a.plays);
      return NextResponse.json({ quizzes: cards });
    }

    const matches = questionBank.filter((question) =>
      (!categorySlug || question.category.toLowerCase().replaceAll(" ", "-") === categorySlug)
      && (!difficulty || question.difficulty === difficulty)
      && (!query || `${question.category} ${question.questionText} ${question.options.join(" ")}`.toLowerCase().includes(query.toLowerCase())),
    );
    const grouped = categories.flatMap((category) => {
      const questions = matches.filter((question) => question.category === category.name);
      if (questions.length === 0) return [];
      return [{
        id: `local-${category.slug}`,
        title: `${category.name}: The Essentials`,
        description: category.description,
        category: { name: category.name, slug: category.slug },
        difficulty: difficulty || "MIXED",
        questions: questions.length,
        plays: 0,
        rating: null,
        userRating: null,
        createdAt: null,
      }];
    });
    if (sort === "newest") grouped.reverse();
    return NextResponse.json({ quizzes: grouped });
  } catch (error) {
    console.error("Quiz search failed.", error);
    return NextResponse.json({ error: "Quiz search is temporarily unavailable." }, { status: 503 });
  }
}
