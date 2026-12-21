const globalForRuns = globalThis as typeof globalThis & {
  completedQuizRuns?: Map<string, number>;
};

const completedRuns = globalForRuns.completedQuizRuns ?? new Map<string, number>();
if (process.env.NODE_ENV !== "production") globalForRuns.completedQuizRuns = completedRuns;

function pruneExpired() {
  const now = Date.now();
  for (const [runId, expiresAt] of completedRuns) {
    if (expiresAt <= now) completedRuns.delete(runId);
  }
}

export function isLocalQuizRunCompleted(runId: string) {
  pruneExpired();
  return completedRuns.has(runId);
}

export function completeLocalQuizRun(runId: string, expiresAt: number) {
  pruneExpired();
  if (completedRuns.has(runId)) return false;
  completedRuns.set(runId, expiresAt);
  return true;
}
