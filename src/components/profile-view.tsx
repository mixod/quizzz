"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, Trophy } from "lucide-react";

type ProfileData = {
  user: { name: string; username: string; role: string };
  stats: { totalQuizzes: number; averageScore: number; highestScore: number; rank: number | null };
  attempts: Array<{ id: string; title: string; category: string; score: number; totalQuestions: number; percentage: number; createdAt: string }>;
};

export function ProfileView() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/profile").then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load profile.");
      setData(result);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load profile."));
  }, []);

  if (error) return <div className="mx-auto max-w-4xl px-5 py-16 text-center"><p role="alert" className="text-sm text-zinc-400">{error}</p><Link href="/login" className="mt-5 inline-block rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#15121c]">Log in</Link></div>;
  if (!data) return <div className="flex min-h-80 items-center justify-center text-violet-200"><LoaderCircle className="animate-spin" /></div>;
  const stats = [{ label: "Quizzes played", value: data.stats.totalQuizzes }, { label: "Average score", value: `${data.stats.averageScore}%` }, { label: "Personal best", value: `${data.stats.highestScore}%` }, { label: "Community rank", value: data.stats.rank ? `#${data.stats.rank}` : "—" }];
  return <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> Home</Link>
    <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-9">
      <div className="absolute -right-20 -top-20 size-72 rounded-full bg-violet-500/10 blur-[80px]" />
      <div className="relative flex flex-wrap items-center gap-4"><span className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-400 to-rose-400 text-2xl font-semibold text-white">{data.user.name.slice(0, 1).toUpperCase()}</span><div><p className="text-xs uppercase tracking-[.15em] text-violet-200">Your listening profile</p><h1 className="mt-1 text-2xl font-semibold">{data.user.name}</h1><p className="mt-1 text-xs text-zinc-500">@{data.user.username}</p></div><Link href="/leaderboard" className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-xs text-zinc-300 hover:bg-white/[.05]"><Trophy size={14} /> Leaderboard</Link></div>
      <div className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map((stat) => <div key={stat.label} className="rounded-xl border border-white/[.06] bg-white/[.025] p-4"><p className="text-2xl font-semibold">{stat.value}</p><p className="mt-1.5 text-[10px] text-zinc-500">{stat.label}</p></div>)}</div>
    </div>
    <div className="mb-4 mt-9 flex items-end justify-between"><div><p className="text-xs uppercase tracking-[.16em] text-violet-300">Your music trail</p><h2 className="mt-1 text-xl font-semibold">Recent quiz history</h2></div><Link href="/quiz" className="text-xs text-zinc-400 hover:text-white">Play another →</Link></div>
    {data.attempts.length === 0 ? <div className="glass rounded-2xl px-5 py-12 text-center"><p className="text-sm text-zinc-400">Your first round is waiting.</p><Link href="/quiz" className="mt-4 inline-block text-xs text-violet-200">Start a quiz →</Link></div> : <div className="glass overflow-hidden rounded-2xl">{data.attempts.map((attempt) => <div key={attempt.id} className="flex items-center justify-between gap-4 border-b border-white/[.05] px-5 py-4 last:border-b-0"><div className="min-w-0"><p className="truncate text-sm font-medium">{attempt.title}</p><p className="mt-1 text-[10px] text-zinc-500">{attempt.category} · {new Date(attempt.createdAt).toLocaleDateString()}</p></div><div className="shrink-0 text-right"><p className="text-sm font-semibold">{attempt.percentage}%</p><p className="mt-1 text-[10px] text-zinc-500">{attempt.score}/{attempt.totalQuestions} correct</p></div></div>)}</div>}
  </div>;
}
