import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "sur_sathi_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be configured.");
  return value ?? "local-development-only-secret-change-me";
}

export function signSession(userId: string) {
  const nonce = randomBytes(16).toString("hex");
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${userId}.${expires}.${nonce}`;
  const signature = createHmac("sha256", secret()).update(payload).digest("base64url");
  return { token: `${Buffer.from(payload).toString("base64url")}.${signature}`, expires };
}

export async function setSessionCookie(userId: string) {
  const { token, expires } = signSession(userId);
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await prisma.authSession.create({
    data: { userId, tokenHash, expiresAt: new Date(expires * 1000) },
  });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires * 1000),
  });
  return token;
}

export async function getSessionUser() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const [encoded, suppliedSignature] = token.split(".");
  if (!encoded || !suppliedSignature) return null;
  const payload = Buffer.from(encoded, "base64url").toString("utf8");
  const expected = createHmac("sha256", secret()).update(payload).digest();
  const supplied = Buffer.from(suppliedSignature, "base64url");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  const [userId, expiry] = payload.split(".");
  if (!userId || Number(expiry) < Date.now() / 1000) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const session = await prisma.authSession.findUnique({
    where: { tokenHash },
    include: { user: { select: { id: true, username: true, name: true, email: true, role: true, image: true } } },
  });
  if (!session || session.userId !== userId || session.expiresAt <= new Date()) return null;
  return session.user;
}

export async function clearSessionCookie() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  store.delete(COOKIE_NAME);
  if (token) {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await prisma.authSession.deleteMany({ where: { tokenHash } });
  }
}

export const sessionCookieName = COOKIE_NAME;
