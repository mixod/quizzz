import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  questionText: z.string().trim().min(10).max(500),
  optionA: z.string().trim().min(1).max(200),
  optionB: z.string().trim().min(1).max(200),
  optionC: z.string().trim().min(1).max(200),
  optionD: z.string().trim().min(1).max(200),
  correctOption: z.enum(["A", "B", "C", "D"]),
  explanation: z.string().trim().min(10).max(1000),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const { id } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check each question field and try again." }, { status: 400 });
    const question = await prisma.question.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ question });
  } catch (error) {
    console.error("Admin question update failed.", error);
    return NextResponse.json({ error: "Could not update this question." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const { id } = await params;
    const question = await prisma.question.findUnique({ where: { id }, select: { quizId: true } });
    if (!question) return NextResponse.json({ error: "Question not found." }, { status: 404 });
    await prisma.$transaction([
      prisma.question.delete({ where: { id } }),
      prisma.quiz.update({ where: { id: question.quizId }, data: { totalQuestions: { decrement: 1 } } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin question delete failed.", error);
    return NextResponse.json({ error: "Could not delete this question." }, { status: 503 });
  }
}
