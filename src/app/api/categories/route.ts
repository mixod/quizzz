import { NextResponse } from "next/server";
import { categories as localCategories } from "@/lib/categories";
import { questionBank } from "@/lib/question-bank";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      categories: localCategories.map((category) => ({
        slug: category.slug,
        name: category.name,
        description: category.description,
        questionCount: questionBank.filter((question) => question.category === category.name).length,
      })),
    });
  }
  try {
    const categories = await prisma.category.findMany({
      include: { quizzes: { select: { _count: { select: { questions: true } } } } },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({
      categories: categories.map((category) => ({
        slug: category.slug,
        name: category.name,
        description: category.description,
        questionCount: category.quizzes.reduce((total, quiz) => total + quiz._count.questions, 0),
      })),
    });
  } catch (error) {
    console.error("Category lookup failed.", error);
    return NextResponse.json({ error: "Categories are temporarily unavailable." }, { status: 503 });
  }
}
