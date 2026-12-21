"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, Medal, Music2, Users } from "lucide-react";

type Leader = { rank: number; username: string; name: string; points: number; quizzes: number };
type Activity = { id: string; name: string; username: string; quiz: string; category: string; score: number; totalQuestions: number; createdAt: string };
export function CommunityPulse() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetch("/api/community/overview").then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Could not load community activity.");
        setLeaders(data.leaders);
        setActivity(data.activity);
      }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load community activity.")).finally(() => setLoading(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return <section className="grid gap-5 py-14 sm:py-20 lg:grid-cols-2">
    <div className="glass rounded-[26px] p-6 sm:p-8">
      <div className="flex items-start justify-between"><div><p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[.17em] text-amber-200"><Medal size={15} /> Community favorites</p><h2 className="mt-2 text-2xl font-semibold">Top listeners</h2></div><Link href="/leaderboard" className="mt-1 flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white">View board <ArrowRight size={13} /></Link></div>
      {loading ? <div className="flex h-48 items-center justify-center text-violet-200"><LoaderCircle className="animate-spin" /></div> : error ? <p role="alert" className="mt-6 text-xs text-rose-200">{error}</p> : leaders.length ? <div className="mt-6 space-y-3">{leaders.map((player) => <div key={player.username} className="flex items-center gap-3 rounded-xl border border-white/[.05] bg-white/[.02] px-3 py-3"><span className={`flex size-8 items-center justify-center rounded-full text-xs font-semibold ${player.rank === 1 ? "bg-amber-300/10 text-amber-200" : "text-zinc-500"}`}>{player.rank}</span><span className="flex size-9 items-center justify-center rounded-full bg-violet-400/10 text-sm font-medium text-violet-200">{player.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{player.name}</p><p className="mt-1 text-[10px] text-zinc-500">@{player.username} · {player.quizzes} rounds</p></div><span className="text-xs font-semibold text-white">{player.points} pts</span></div>)}</div> : <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/[.08] text-center"><Users size={20} className="text-violet-200" /><p className="mt-3 text-xs text-zinc-300">Be the first to make the board.</p><Link href="/quiz" className="mt-2 text-[10px] text-violet-200">Play a round →</Link></div>}
    </div>
    <div className="glass rounded-[26px] p-6 sm:p-8">
      <div><p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[.17em] text-emerald-200"><Music2 size={15} /> Happening around SurSathi</p><h2 className="mt-2 text-2xl font-semibold">Recent activity</h2></div>
      {loading ? <div className="flex h-48 items-center justify-center text-violet-200"><LoaderCircle className="animate-spin" /></div> : error ? <p role="alert" className="mt-6 text-xs text-rose-200">{error}</p> : activity.length ? <div className="mt-6 space-y-3">{activity.map((item) => <div key={item.id} className="flex items-start gap-3 rounded-xl border border-white/[.05] bg-white/[.02] px-3 py-3"><span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/[.08] text-emerald-200"><Music2 size={14} /></span><div className="min-w-0 flex-1"><p className="text-xs leading-5"><span className="font-medium text-white">{item.name}</span><span className="text-zinc-500"> played </span><span className="text-zinc-300">{item.quiz}</span></p><p className="mt-1 text-[10px] text-zinc-500">{item.score}/{item.totalQuestions} correct · {item.category} · {new Date(item.createdAt).toLocaleDateString()}</p></div></div>)}</div> : <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/[.08] text-center"><Music2 size={20} className="text-emerald-200" /><p className="mt-3 text-xs text-zinc-300">The community playlist starts with you.</p><Link href="/register" className="mt-2 text-[10px] text-violet-200">Join the community →</Link></div>}
    </div>
  </section>;
}
