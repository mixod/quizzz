"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Clock3, LoaderCircle, RotateCcw, Share2, Sparkles, Trophy, X } from "lucide-react";
import { categories } from "@/lib/categories";
import type { Difficulty } from "@/lib/question-bank";

type PublicQuestion = { id: string; category: string; questionText: string; options: [string, string, string, string] };
type ReviewAnswer = PublicQuestion & { selectedOption: string | null; correctOption: string; correct: boolean; explanation: string };
type Result = { score: number; totalQuestions: number; percentage: number; timeTaken: number; category: string; difficulty: Difficulty; review: ReviewAnswer[] };
type QuizPayload = { sessionId: string; category: string; difficulty: Difficulty; questions: PublicQuestion[] };
type AnswerFeedback = { correct: boolean; correctOption: string; correctAnswer: string; explanation: string };
type CategoryOption = { slug: string; name: string };

const letters = ["A", "B", "C", "D"] as const;
const formatTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

export function QuizApp({ initialCategory = "", initialDifficulty = "MEDIUM", initialChallengeId = "", initialQuizId = "" }: { initialCategory?: string; initialDifficulty?: Difficulty; initialChallengeId?: string; initialQuizId?: string }) {
  const [settings, setSettings] = useState({ category: initialCategory, difficulty: initialDifficulty });
  const [activeQuizId, setActiveQuizId] = useState(initialQuizId);
  const [activeChallengeId, setActiveChallengeId] = useState(initialChallengeId);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>(categories.map(({ slug, name }) => ({ slug, name })));
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D" | null>>({});
  const [feedback, setFeedback] = useState<Record<string, AnswerFeedback>>({});
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(600);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const autoSubmitted = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetch("/api/categories").then(async (response) => {
        const data = await response.json();
        if (response.ok) setCategoryOptions(data.categories);
      }).catch((reason) => console.error("Could not load quiz categories.", reason));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const startQuiz = useCallback(async () => {
    setLoading(true);
    setError("");
    setResult(null);
    setAnswers({});
    setFeedback({});
    setCurrent(0);
    autoSubmitted.current = false;
    try {
      const response = await fetch("/api/quiz/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ category: settings.category || undefined, difficulty: settings.difficulty, count: 10, challengeId: activeChallengeId || undefined, quizId: activeQuizId || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not start quiz.");
      setQuiz(data);
      setSeconds(600);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [activeChallengeId, activeQuizId, settings.category, settings.difficulty]);

  const submitQuiz = useCallback(async () => {
    if (!quiz || loading || result) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: quiz.sessionId, answers }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not submit quiz.");
      setResult(data);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [answers, loading, quiz, result]);

  useEffect(() => {
    if (!quiz || result) return;
    if (seconds <= 0) {
      if (!autoSubmitted.current) {
        autoSubmitted.current = true;
        window.setTimeout(() => void submitQuiz(), 0);
      }
      return;
    }
    const interval = window.setInterval(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearInterval(interval);
  }, [quiz, result, seconds, submitQuiz]);

  const answeredCount = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);

  async function checkAnswer() {
    if (!quiz || !selected || feedback[question.id]) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/quiz/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: quiz.sessionId, questionId: question.id, selectedOption: selected }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not check your answer.");
      setFeedback({ ...feedback, [question.id]: data });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not check your answer.");
    } finally {
      setLoading(false);
    }
  }

  async function shareResult() {
    if (!quiz || !result) return;
    setShareMessage("");
    try {
      const response = await fetch("/api/quiz/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: quiz.sessionId, answers }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not create share link.");
      const url = `${window.location.origin}/share/${data.token}`;
      await navigator.clipboard.writeText(url);
      setShareMessage("Share link copied!");
    } catch {
      setShareMessage("Couldn't copy your link. Try again.");
    }
  }

  if (result) {
    const title = result.percentage >= 80 ? "You're a true music head." : result.percentage >= 50 ? "You know your way around the playlist." : "Every great listener starts somewhere.";
    return <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <button onClick={() => { setResult(null); setQuiz(null); setActiveQuizId(""); setActiveChallengeId(""); }} className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={16} /> Set up another quiz</button>
      <div className="glass relative overflow-hidden rounded-[30px] p-6 sm:p-10">
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-violet-500/10 blur-[80px]" />
        <div className="relative grid gap-8 sm:grid-cols-[1fr_auto] sm:items-center">
          <div><span className="inline-flex items-center gap-2 rounded-full bg-violet-400/10 px-3 py-1.5 text-[11px] font-medium text-violet-200"><Sparkles size={13} /> ROUND COMPLETE</span><h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 text-sm text-zinc-400">{result.category} · {result.difficulty.toLowerCase()} · {formatTime(result.timeTaken)}</p>
            <div className="mt-7 flex flex-wrap gap-7">
              <div><p className="text-2xl font-semibold text-white">{result.score}<span className="text-zinc-500">/{result.totalQuestions}</span></p><p className="mt-1 text-[11px] text-zinc-500">correct answers</p></div>
              <div><p className="text-2xl font-semibold text-emerald-300">{result.percentage}%</p><p className="mt-1 text-[11px] text-zinc-500">your score</p></div>
              <div><p className="text-2xl font-semibold text-rose-300">{result.totalQuestions - result.score}</p><p className="mt-1 text-[11px] text-zinc-500">to learn next time</p></div>
            </div>
          </div>
          <div className="relative flex size-36 items-center justify-center rounded-full border border-white/10 bg-[#15121d] sm:size-44">
            <div className="absolute inset-2 rounded-full border-[5px] border-white/[.06]" style={{ background: `conic-gradient(#a78bfa ${result.percentage * 3.6}deg, transparent 0)` }} />
            <div className="absolute inset-[11px] rounded-full bg-[#15121d]" /><div className="relative text-center"><p className="text-4xl font-semibold">{result.percentage}<span className="text-xl">%</span></p><p className="mt-1 text-[10px] text-zinc-500">SCORE</p></div>
          </div>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-3 border-t border-white/[.07] pt-6">
          <button onClick={() => void startQuiz()} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#15121c] transition hover:bg-violet-100"><RotateCcw size={15} /> Play again</button>
          <button onClick={() => void shareResult()} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm text-white transition hover:bg-white/[.06]"><Share2 size={15} /> Share result</button>
          <Link href="/leaderboard" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm text-white transition hover:bg-white/[.06]"><Trophy size={15} /> Leaderboard</Link>
          {shareMessage && <span className="self-center text-xs text-emerald-300">{shareMessage}</span>}
        </div>
      </div>
      <div className="mt-8">
        <div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-medium uppercase tracking-[.17em] text-violet-300">The replay</p><h2 className="mt-1 text-xl font-semibold">Your answer review</h2></div><span className="text-xs text-zinc-500">{result.totalQuestions} questions</span></div>
        <div className="space-y-3">{result.review.map((item, index) => <article key={`${item.id}-${index}`} className="glass rounded-2xl p-5">
          <div className="flex items-start gap-3"><span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${item.correct ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{item.correct ? <Check size={15} /> : <X size={15} />}</span><div className="flex-1"><p className="text-sm font-medium leading-6 text-white">{index + 1}. {item.questionText}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{item.options.map((option, optionIndex) => {
              const letter = letters[optionIndex];
              const isCorrect = item.correctOption === letter;
              const isSelected = item.selectedOption === letter;
              return <div key={letter} className={`rounded-lg border px-3 py-2 text-xs ${isCorrect ? "border-emerald-400/25 bg-emerald-400/[.07] text-emerald-100" : isSelected ? "border-rose-400/25 bg-rose-400/[.06] text-rose-100" : "border-white/[.06] text-zinc-500"}`}><span className="mr-2 opacity-60">{letter}</span>{option}{isCorrect ? "  · Correct answer" : isSelected ? "  · Your answer" : ""}</div>;
            })}</div><p className="mt-3 text-xs leading-5 text-zinc-400">{item.explanation}</p></div></div>
        </article>)}</div>
      </div>
    </div>;
  }

  if (!quiz) return <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={16} /> Back home</Link>
    <div className="relative overflow-hidden rounded-[30px] border border-white/[.07] bg-gradient-to-br from-[#211832] via-[#15121e] to-[#100e16] p-6 sm:p-11">
      <div className="absolute -right-28 -top-36 size-96 rounded-full bg-violet-500/[.1] blur-[100px]" />
      <div className="relative grid gap-10 lg:grid-cols-[.95fr_1.05fr] lg:items-center">
        <div><span className="inline-flex items-center gap-2 rounded-full border border-violet-300/15 bg-violet-300/[.07] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[.14em] text-violet-200"><Sparkles size={13} /> Find your next favorite fact</span>
          <h1 className="mt-5 max-w-lg text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">The music is yours.<br /><span className="text-violet-300">Prove you know it.</span></h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-zinc-400">Choose a category, set your level, and take on up to ten questions. Your score is checked securely when you finish.</p>
          <div className="mt-7 flex items-center gap-3 text-xs text-zinc-500"><span className="flex size-8 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300"><Clock3 size={15} /></span>10 minutes · up to 10 questions · No pressure, all music</div>
        </div>
        <div className="glass rounded-2xl p-5 sm:p-7">
          <label className="block text-xs font-medium text-zinc-300" htmlFor="category">Choose your listening room</label>
          <select id="category" value={settings.category} onChange={(event) => setSettings({ ...settings, category: event.target.value })} className="mt-2.5 w-full rounded-xl border border-white/10 bg-[#15131d] px-4 py-3.5 text-sm text-white outline-none transition focus:border-violet-400/50">
            <option value="">A little bit of everything</option>{categoryOptions.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
          </select>
          <p className="mb-3 mt-6 text-xs font-medium text-zinc-300">Pick your pace</p>
          <div className="grid grid-cols-3 gap-2">{(["EASY", "MEDIUM", "HARD"] as const).map((level) => <button key={level} onClick={() => setSettings({ ...settings, difficulty: level })} className={`rounded-xl border px-3 py-3 text-xs font-medium transition ${settings.difficulty === level ? "border-violet-300/30 bg-violet-300/10 text-violet-100" : "border-white/[.07] bg-white/[.02] text-zinc-500 hover:bg-white/[.05] hover:text-zinc-200"}`}>{level[0] + level.slice(1).toLowerCase()}</button>)}</div>
          <button onClick={() => void startQuiz()} disabled={loading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-400 to-fuchsia-400 py-3.5 text-sm font-semibold text-[#15111d] transition hover:brightness-110 disabled:opacity-60">{loading ? <><LoaderCircle size={17} className="animate-spin" /> Getting your quiz ready…</> : <>Let&apos;s play <ArrowRight size={16} /></>}</button>
          {error && <p role="alert" className="mt-3 text-center text-xs text-rose-300">{error}</p>}
        </div>
      </div>
    </div>
  </div>;

  const question = quiz.questions[current];
  const selected = answers[question.id] ?? null;
  const timerUrgent = seconds < 60;
  return <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div><button onClick={() => setQuiz(null)} className="mb-3 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-white"><ChevronLeft size={15} /> Exit quiz</button><p className="text-xs font-medium uppercase tracking-[.16em] text-violet-300">{quiz.category} <span className="px-1 text-zinc-600">/</span> {quiz.difficulty.toLowerCase()}</p><h1 className="mt-1 text-xl font-semibold">Stay in the groove</h1></div>
      <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-lg ${timerUrgent ? "border-rose-400/30 bg-rose-400/[.08] text-rose-200" : "border-white/[.08] bg-white/[.03] text-white"}`}><Clock3 size={17} /> {formatTime(seconds)}</div>
    </div>
    <div className="mb-7">
      <div className="mb-2 flex justify-between text-[11px] text-zinc-500"><span>Question {current + 1} of {quiz.questions.length}</span><span>{answeredCount} answered</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[.06]"><div className="progress-shine h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-rose-400 transition-all duration-500" style={{ width: `${(answeredCount / quiz.questions.length) * 100}%` }} /></div>
    </div>
    <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
      <section className="glass rounded-[26px] p-5 sm:p-9">
        <div className="mb-6 flex items-center justify-between"><span className="rounded-full border border-white/[.08] bg-white/[.04] px-3 py-1.5 text-[10px] text-zinc-400">{question.category}</span><span className="font-mono text-xs text-zinc-600">#{String(current + 1).padStart(2, "0")}</span></div>
        <h2 className="max-w-3xl text-2xl font-medium leading-snug tracking-tight text-white sm:text-3xl">{question.questionText}</h2>
        <p className="mb-5 mt-3 text-xs text-zinc-500">Choose one answer</p>
        <div className="grid gap-3 sm:grid-cols-2">{question.options.map((option, index) => {
          const letter = letters[index];
          const isSelected = selected === letter;
          const isCorrect = feedback[question.id]?.correctOption === letter;
          const isWrongSelection = feedback[question.id] && isSelected && !feedback[question.id].correct;
          return <button key={letter} disabled={Boolean(feedback[question.id])} onClick={() => setAnswers({ ...answers, [question.id]: letter })} className={`group flex min-h-[65px] items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${isCorrect ? "border-emerald-300/30 bg-emerald-400/[.08] text-emerald-100" : isWrongSelection ? "border-rose-300/30 bg-rose-400/[.07] text-rose-100" : isSelected ? "border-violet-300/40 bg-violet-400/[.1] text-white shadow-[0_0_24px_rgba(167,139,250,.06)]" : "border-white/[.07] bg-white/[.025] text-zinc-300 hover:border-white/15 hover:bg-white/[.05] disabled:hover:bg-white/[.025]"}`}><span className={`flex size-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs ${isCorrect ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-100" : isWrongSelection ? "border-rose-300/20 bg-rose-300/10 text-rose-100" : isSelected ? "border-violet-300/20 bg-violet-300/10 text-violet-100" : "border-white/[.08] text-zinc-500 group-hover:text-zinc-300"}`}>{letter}</span><span className="text-sm leading-5">{option}</span>{isCorrect && <Check size={16} className="ml-auto shrink-0 text-emerald-200" />}{isWrongSelection && <X size={16} className="ml-auto shrink-0 text-rose-200" />}{isSelected && !feedback[question.id] && <Check size={16} className="ml-auto shrink-0 text-violet-200" />}</button>;
        })}</div>
        {selected && !feedback[question.id] && <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-violet-200/75">Lock in this answer to see how you did.</p><button onClick={() => void checkAnswer()} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[.08] px-4 py-2 text-xs font-medium text-violet-100 hover:bg-violet-300/[.14] disabled:opacity-50">{loading ? <LoaderCircle size={13} className="animate-spin" /> : <Check size={13} />} Check answer</button></div>}
        {feedback[question.id] && <div className={`mt-4 rounded-xl border p-4 ${feedback[question.id].correct ? "border-emerald-300/15 bg-emerald-300/[.05]" : "border-rose-300/15 bg-rose-300/[.05]"}`}><p className={`text-xs font-semibold ${feedback[question.id].correct ? "text-emerald-200" : "text-rose-200"}`}>{feedback[question.id].correct ? "That's right!" : `Not quite — the answer is ${feedback[question.id].correctAnswer}.`}</p><p className="mt-1.5 text-xs leading-5 text-zinc-400">{feedback[question.id].explanation}</p></div>}
        <div className="mt-8 flex items-center justify-between border-t border-white/[.06] pt-5">
          <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0} className="inline-flex items-center gap-2 rounded-full border border-white/[.08] px-4 py-2.5 text-xs text-zinc-300 transition hover:bg-white/[.05] disabled:opacity-30"><ChevronLeft size={15} /> Previous</button>
          {current < quiz.questions.length - 1 ? <button onClick={() => setCurrent(current + 1)} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#15121c] transition hover:bg-violet-100">Next question <ChevronRight size={15} /></button> : <button onClick={() => void submitQuiz()} disabled={loading} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 px-5 py-2.5 text-xs font-semibold text-[#15121c] transition hover:brightness-110 disabled:opacity-60">{loading ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />} Finish round</button>}
        </div>
        {error && <p role="alert" className="mt-3 text-right text-xs text-rose-300">{error}</p>}
      </section>
      <aside className="glass h-fit rounded-[22px] p-5">
        <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-medium">Your progress</h3><span className="text-[10px] text-zinc-500">{answeredCount}/{quiz.questions.length}</span></div>
        <div className="grid grid-cols-5 gap-2 lg:grid-cols-4">{quiz.questions.map((item, index) => {
          const isCurrent = current === index;
          const isAnswered = Boolean(answers[item.id]);
          return <button key={item.id} onClick={() => setCurrent(index)} aria-label={`Go to question ${index + 1}`} className={`flex aspect-square items-center justify-center rounded-lg border text-xs transition ${isCurrent ? "border-violet-300/40 bg-violet-400/15 text-violet-100" : isAnswered ? "border-emerald-300/15 bg-emerald-300/[.07] text-emerald-200" : "border-white/[.06] text-zinc-600 hover:bg-white/[.04]"}`}>{String(index + 1).padStart(2, "0")}</button>;
        })}</div>
        <div className="mt-5 border-t border-white/[.06] pt-4 text-[11px] leading-5 text-zinc-500">Your answers are checked on the server when you finish. Correct answers stay hidden until then.</div>
        <button onClick={() => void submitQuiz()} disabled={loading} className="mt-4 w-full rounded-xl border border-white/[.08] py-3 text-xs font-medium text-zinc-300 transition hover:bg-white/[.05] disabled:opacity-50">Submit round</button>
      </aside>
    </div>
  </div>;
}
