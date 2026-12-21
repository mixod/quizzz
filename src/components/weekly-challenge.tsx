"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, Trophy } from "lucide-react";

type Challenge = { id: string | null; title: string; description: string; categorySlug: string; participants: number; endsAt: string | null; questionCount: number };
export function WeeklyChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetch("/api/challenges").then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Could not load challenge.");
        setChallenge(data.challenge);
        setLoaded(true);
      }).catch((reason) => {
        setError(reason instanceof Error ? reason.message : "Could not load challenge.");
        setLoaded(true);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (error) return <div className="relative overflow-hidden rounded-[28px] border border-white/[.08] bg-[#17131e] p-7 sm:p-10"><p role="alert" className="text-sm text-rose-200">{error}</p></div>;
  if (!loaded) return <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-[28px] border border-white/[.08] bg-[#17131e] text-violet-200"><LoaderCircle className="animate-spin" /></div>;
  if (!challenge) return <div className="glass flex min-h-[300px] flex-col items-center justify-center rounded-[28px] p-8 text-center"><Trophy size={22} className="text-violet-200" /><h2 className="mt-4 text-xl font-semibold">A new challenge is on its way.</h2><p className="mt-2 text-sm text-zinc-500">Choose any music room while the next community challenge is being prepared.</p><Link href="/quizzes" className="mt-5 text-xs text-violet-200">Explore quizzes →</Link></div>;
  const href = `/quiz?category=${challenge.categorySlug}${challenge.id ? `&challengeId=${challenge.id}` : ""}`;
  return <div className="relative overflow-hidden rounded-[28px] border border-white/[.08] bg-gradient-to-br from-[#291c37] via-[#20182b] to-[#14111b] p-7 sm:p-10">
    <div className="absolute -right-12 -top-20 size-72 rounded-full bg-rose-500/[.08] blur-[80px]" />
    <div className="relative max-w-xl">
      <div className="mb-8 flex size-12 items-center justify-center rounded-2xl border border-rose-300/15 bg-rose-300/[.08] text-rose-200"><Trophy size={21} /></div>
      <p className="text-xs font-medium uppercase tracking-[.2em] text-rose-200/75">This week&apos;s listening party</p>
      <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{challenge.title}</h2>
      <p className="mt-3 text-sm text-zinc-500">{challenge.questionCount} questions · {challenge.participants} players{challenge.endsAt ? ` · Ends ${new Date(challenge.endsAt).toLocaleDateString()}` : ""}</p>
      <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">{challenge.description}</p>
      <Link href={href} className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#16121d] transition hover:bg-rose-50">Take this week&apos;s challenge <ArrowRight size={16} /></Link>
    </div>
    <div className="equalizer absolute bottom-9 right-10 hidden h-20 items-end gap-1.5 opacity-60 sm:flex">{[1, 2, 3, 4, 5, 6, 7].map((n) => <span key={n} className="w-2 rounded-full bg-gradient-to-t from-rose-400 to-violet-300" style={{ height: `${10 + (n * 17) % 46}px` }} />)}</div>
  </div>;
}
