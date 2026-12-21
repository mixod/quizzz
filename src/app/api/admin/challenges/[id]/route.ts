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

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check challenge details and dates." }, { status: 400 });
    const { id } = await params;
    const challenge = await prisma.challenge.update({
      where: { id },
      data: {
        ...parsed.data,
        startDate: new Date(parsed.data.startDate),
        endDate: new Date(parsed.data.endDate),
      },
    });
    return NextResponse.json({ challenge });
  } catch (error) {
    console.error("Admin challenge update failed.", error);
    return NextResponse.json({ error: "Could not update this challenge." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const { id } = await params;
    await prisma.challenge.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin challenge delete failed.", error);
    return NextResponse.json({ error: "Could not delete this challenge." }, { status: 503 });
  }
}
