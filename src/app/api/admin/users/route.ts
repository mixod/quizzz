import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ userId: z.string().min(1), role: z.enum(["USER", "ADMIN"]) });

export async function GET() {
  try {
    const current = await getSessionUser();
    if (current?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const users = await prisma.user.findMany({
      select: { id: true, username: true, name: true, email: true, role: true, createdAt: true, _count: { select: { attempts: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ users });
  } catch (error) {
    console.error("Admin user list failed.", error);
    return NextResponse.json({ error: "User management is temporarily unavailable." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const current = await getSessionUser();
    if (current?.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid user update." }, { status: 400 });
    if (parsed.data.userId === current.id && parsed.data.role !== "ADMIN") {
      return NextResponse.json({ error: "You cannot remove your own administrator access." }, { status: 400 });
    }
    const user = await prisma.user.update({
      where: { id: parsed.data.userId },
      data: { role: parsed.data.role },
      select: { id: true, username: true, name: true, role: true },
    });
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Admin user role update failed.", error);
    return NextResponse.json({ error: "Could not update this user." }, { status: 503 });
  }
}
