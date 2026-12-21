import { Navigation } from "@/components/navigation";
import { QuizApp } from "@/components/quiz-app";
import type { Difficulty } from "@/lib/question-bank";

export default async function QuizPage({ searchParams }: { searchParams: Promise<{ category?: string; difficulty?: string; challengeId?: string; quizId?: string }> }) {
  const params = await searchParams;
  const difficulty: Difficulty = params.difficulty === "EASY" || params.difficulty === "HARD" ? params.difficulty : "MEDIUM";
  return <main className="min-h-screen"><Navigation /><QuizApp initialCategory={params.category ?? ""} initialDifficulty={difficulty} initialChallengeId={params.challengeId ?? ""} initialQuizId={params.quizId ?? ""} /></main>;
}
