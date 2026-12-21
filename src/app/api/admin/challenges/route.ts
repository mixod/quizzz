import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(500),
  quizId: z.string().min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
}).refine((value) => new Date(value.endDate) > new Date(value.startDate), {
  message: "Challenge end date must be after its start date.",
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const [challenges, quizzes] = await Promise.all([
      prisma.challenge.findMany({
        include: { quiz: { include: { category: { select: { name: true } } } }, _count: { select: { participants: true } } },
        orderBy: { startDate: "desc" },
      }),
      prisma.quiz.findMany({ select: { id: true, title: true, category: { select: { name: true } } }, orderBy: { title: "asc" } }),
    ]);
    return NextResponse.json({ challenges, quizzes });
  } catch (error) {
    console.error("Admin challenge list failed.", error);
    return NextResponse.json({ error: "Challenge management is temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check challenge details and dates." }, { status: 400 });
    const challenge = await prisma.challenge.create({
      data: {
        ...parsed.data,
        startDate: new Date(parsed.data.startDate),
        endDate: new Date(parsed.data.endDate),
      },
    });
    return NextResponse.json({ challenge }, { status: 201 });
  } catch (error) {
    console.error("Admin challenge create failed.", error);
    return NextResponse.json({ error: "Could not save this challenge." }, { status: 503 });
  }
}
