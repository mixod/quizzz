import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const questionSchema = z.object({
  categorySlug: z.string().min(1),
  quizId: z.string().optional(),
  questionText: z.string().trim().min(10).max(500),
  optionA: z.string().trim().min(1).max(200),
  optionB: z.string().trim().min(1).max(200),
  optionC: z.string().trim().min(1).max(200),
  optionD: z.string().trim().min(1).max(200),
  correctOption: z.enum(["A", "B", "C", "D"]),
  explanation: z.string().trim().min(10).max(1000),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

async function adminOnly() {
  const user = await getSessionUser();
  return user?.role === "ADMIN";
}

export async function GET() {
  try {
    if (!(await adminOnly())) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const [questions, categories] = await Promise.all([
      prisma.question.findMany({
        include: { quiz: { include: { category: { select: { name: true, slug: true } } } } },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      prisma.category.findMany({ select: { name: true, slug: true }, orderBy: { name: "asc" } }),
    ]);
    return NextResponse.json({ questions, categories });
  } catch (error) {
    console.error("Admin question list failed.", error);
    return NextResponse.json({ error: "Question management is temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`admin-question:${ip}`, 30, 60_000)) return NextResponse.json({ error: "Rate limit reached." }, { status: 429 });
  try {
    if (!(await adminOnly())) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const parsed = questionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check each question field and try again." }, { status: 400 });
    const { categorySlug, quizId, ...fields } = parsed.data;
    const category = await prisma.category.findUnique({ where: { slug: categorySlug } });
    if (!category) return NextResponse.json({ error: "Category not found." }, { status: 404 });
    let quiz = quizId ? await prisma.quiz.findUnique({ where: { id: quizId } }) : null;
    if (quiz && quiz.categoryId !== category.id) return NextResponse.json({ error: "Selected quiz does not belong to this category." }, { status: 400 });
    if (quizId && !quiz) return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    quiz ??= await prisma.quiz.findFirst({ where: { categoryId: category.id }, orderBy: { createdAt: "asc" } })
      ?? await prisma.quiz.create({
        data: {
          title: `${category.name} — Community Questions`,
          description: `Community quiz for ${category.name.toLowerCase()}.`,
          categoryId: category.id,
          difficulty: "MEDIUM",
          totalQuestions: 0,
        },
      });
    const question = await prisma.question.create({ data: { quizId: quiz.id, ...fields } });
    await prisma.quiz.update({ where: { id: quiz.id }, data: { totalQuestions: { increment: 1 } } });
    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    console.error("Admin question create failed.", error);
    return NextResponse.json({ error: "Could not save this question." }, { status: 503 });
  }
}
