"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Crown, LoaderCircle, Trophy } from "lucide-react";

type Player = { rank: number; username: string; name: string; image: string | null; points: number; quizzes: number; average: number };
export function LeaderboardView() {
  const [period, setPeriod] = useState("weekly");
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/leaderboard?period=${period}`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load leaderboard.");
      setPlayers(data.players);
      setError("");
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load leaderboard.")).finally(() => setLoading(false));
  }, [period]);

  return <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> Home</Link>
    <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-9">
      <div className="absolute -right-20 -top-20 size-72 rounded-full bg-amber-400/[.08] blur-[80px]" />
      <div className="relative flex flex-wrap items-end justify-between gap-5">
        <div><span className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[.17em] text-amber-200"><Trophy size={15} /> Community scoreboard</span><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">The listening leaderboard</h1><p className="mt-2 text-sm text-zinc-400">Every round adds to the community&apos;s collective music knowledge.</p></div>
        <div className="flex rounded-full border border-white/[.08] bg-black/10 p-1">{["weekly", "monthly", "global"].map((item) => <button key={item} onClick={() => { setLoading(true); setPeriod(item); }} className={`rounded-full px-3 py-2 text-[11px] capitalize transition ${period === item ? "bg-white text-[#15121c]" : "text-zinc-400 hover:text-white"}`}>{item}</button>)}</div>
      </div>
      {loading ? <div className="flex min-h-56 items-center justify-center text-violet-200"><LoaderCircle className="animate-spin" /></div> : error ? <p role="alert" className="mt-8 rounded-xl border border-rose-400/15 bg-rose-400/[.05] p-4 text-sm text-rose-200">{error}</p> : players.length === 0 ? <div className="mt-8 rounded-2xl border border-white/[.06] bg-white/[.02] px-5 py-14 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-full bg-violet-400/10 text-violet-200"><Trophy size={21} /></div><h2 className="mt-4 text-lg font-medium">The board is ready for its first player.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">Log in and complete a quiz to put your name on the community leaderboard.</p><Link href="/quiz" className="mt-5 inline-block rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#15121c]">Play a quiz</Link></div> : <div className="relative mt-8 overflow-hidden rounded-2xl border border-white/[.07]">
        <div className="grid grid-cols-[48px_1fr_80px_80px] gap-3 bg-white/[.03] px-4 py-3 text-[10px] uppercase tracking-[.12em] text-zinc-500 sm:grid-cols-[65px_1fr_110px_110px_110px]"><span>Rank</span><span>Player</span><span className="text-right">Points</span><span className="hidden text-right sm:block">Quizzes</span><span className="text-right">Avg.</span></div>
        {players.map((player) => <div key={player.username} className="grid grid-cols-[48px_1fr_80px_80px] items-center gap-3 border-t border-white/[.05] px-4 py-4 sm:grid-cols-[65px_1fr_110px_110px_110px]">
          <span className={`flex size-8 items-center justify-center rounded-full text-xs font-semibold ${player.rank === 1 ? "bg-amber-300/10 text-amber-200" : "text-zinc-500"}`}>{player.rank === 1 ? <Crown size={15} /> : player.rank}</span>
          <span className="flex min-w-0 items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400/25 to-rose-400/20 text-xs font-semibold text-violet-100">{player.name.slice(0, 1).toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-sm font-medium">{player.name}</span><span className="block truncate text-[10px] text-zinc-500">@{player.username}</span></span></span>
          <span className="text-right text-sm font-semibold text-white">{player.points.toLocaleString()}</span><span className="hidden text-right text-xs text-zinc-400 sm:block">{player.quizzes}</span><span className="text-right text-xs text-zinc-300">{player.average}%</span>
        </div>)}
      </div>}
    </div>
  </main>;
}
