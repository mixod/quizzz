import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import type { Difficulty, QuizQuestion } from "@/lib/question-bank";

export type QuizSession = {
  runId: string;
  quizId: string;
  category: string;
  difficulty: Difficulty;
  startedAt: number;
  expiresAt: number;
  challengeId?: string;
  questions: Array<
    Pick<
      QuizQuestion,
      | "id"
      | "questionText"
      | "options"
      | "correctOption"
      | "explanation"
      | "category"
    > & { databaseId?: string }
  >;
  userId?: string;
};

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production.");
  }
  return createHash("sha256")
    .update(secret ?? "local-development-only-secret-change-me")
    .digest();
}

export function sealQuizSession(session: QuizSession) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(session)),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString(
    "base64url",
  );
}

export function openQuizSession(token: string): QuizSession {
  const packed = Buffer.from(token, "base64url");
  if (packed.length < 29 || packed.length > 32_000)
    throw new Error("Invalid quiz session.");
  const iv = packed.subarray(0, 12);
  const tag = packed.subarray(12, 28);
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  const json = Buffer.concat([
    decipher.update(packed.subarray(28)),
    decipher.final(),
  ]).toString("utf8");
  const session = JSON.parse(json) as QuizSession;
  if (!session.expiresAt || session.expiresAt < Date.now())
    throw new Error("Quiz session expired.");
  return session;
}
