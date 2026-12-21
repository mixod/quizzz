import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  categorySlug: z.string().min(1),
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(500),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});
const featureSchema = z.object({ quizId: z.string().min(1), featured: z.boolean() });

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const quizzes = await prisma.quiz.findMany({
      include: { category: { select: { name: true, slug: true } }, _count: { select: { questions: true, attempts: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ quizzes });
  } catch (error) {
    console.error("Admin quiz list failed.", error);
    return NextResponse.json({ error: "Quiz management is temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check quiz details and try again." }, { status: 400 });
    const { categorySlug, ...fields } = parsed.data;
    const category = await prisma.category.findUnique({ where: { slug: categorySlug } });
    if (!category) return NextResponse.json({ error: "Category not found." }, { status: 404 });
    const quiz = await prisma.quiz.create({ data: { ...fields, categoryId: category.id } });
    return NextResponse.json({ quiz }, { status: 201 });
  } catch (error) {
    console.error("Admin quiz create failed.", error);
    return NextResponse.json({ error: "Could not create quiz." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const parsed = featureSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid featured quiz update." }, { status: 400 });
    const quiz = await prisma.quiz.update({ where: { id: parsed.data.quizId }, data: { featured: parsed.data.featured } });
    return NextResponse.json({ quiz });
  } catch (error) {
    console.error("Admin featured quiz update failed.", error);
    return NextResponse.json({ error: "Could not update featured quiz." }, { status: 503 });
  }
}
