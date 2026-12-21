import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Could not read the current session.", error);
    return NextResponse.json({ error: "Session lookup is unavailable." }, { status: 503 });
  }
}
