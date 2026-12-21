import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  quizId: z.string().min(1).max(100),
  rating: z.number().int().min(1).max(5),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`quiz-rating:${ip}`, 20, 60_000)) return NextResponse.json({ error: "Too many ratings. Try again shortly." }, { status: 429 });
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Log in to rate a quiz." }, { status: 401 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Choose a rating from 1 to 5." }, { status: 400 });
    await prisma.quizRating.upsert({
      where: { userId_quizId: { userId: user.id, quizId: parsed.data.quizId } },
      update: { rating: parsed.data.rating },
      create: { userId: user.id, quizId: parsed.data.quizId, rating: parsed.data.rating },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Quiz rating failed.", error);
    return NextResponse.json({ error: "Could not save your rating." }, { status: 503 });
  }
}
