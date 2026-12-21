import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export type SharedResult = {
  category: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeTaken: number;
  review: Array<{
    id: string;
    questionText: string;
    options: [string, string, string, string];
    selectedOption: string | null;
    correctOption: string;
    correct: boolean;
    explanation: string;
  }>;
  expiresAt: number;
};

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be configured.");
  return createHash("sha256").update(secret ?? "local-development-only-secret-change-me").digest();
}

export function sealSharedResult(result: SharedResult) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(result)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}

export function openSharedResult(token: string): SharedResult {
  const packed = Buffer.from(token, "base64url");
  if (packed.length < 29 || packed.length > 32_000) throw new Error("Invalid share link.");
  const decipher = createDecipheriv("aes-256-gcm", getKey(), packed.subarray(0, 12));
  decipher.setAuthTag(packed.subarray(12, 28));
  const result = JSON.parse(Buffer.concat([decipher.update(packed.subarray(28)), decipher.final()]).toString("utf8")) as SharedResult;
  if (!result.expiresAt || result.expiresAt < Date.now()) throw new Error("Share link expired.");
  return result;
}
