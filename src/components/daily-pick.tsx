"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, LoaderCircle } from "lucide-react";

type Daily = { title: string; description: string; category: string; categorySlug: string; questionCount: number; endsAt: string };
export function DailyPick() {
  const [daily, setDaily] = useState<Daily | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetch("/api/challenges?type=daily").then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Could not load daily quiz.");
        setDaily(data.challenge);
      }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not load daily quiz."));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (error) return <div className="glass rounded-2xl p-5"><p role="alert" className="text-xs text-rose-200">{error}</p></div>;
  if (!daily) return <div className="glass flex min-h-40 items-center justify-center rounded-2xl text-violet-200"><LoaderCircle size={18} className="animate-spin" /></div>;
  return <div className="glass relative overflow-hidden rounded-2xl p-5 sm:p-6">
    <span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/[.09] text-violet-200"><CalendarDays size={18} /></span>
    <p className="mt-5 text-[10px] font-medium uppercase tracking-[.17em] text-violet-200">A new tune every day</p>
    <h3 className="mt-2 text-lg font-semibold">{daily.title}</h3>
    <p className="mt-2 text-xs leading-5 text-zinc-400">{daily.category} · {daily.questionCount} medium questions</p>
    <p className="mt-3 text-xs leading-5 text-zinc-500">{daily.description}</p>
    <Link href={`/quiz?category=${daily.categorySlug}`} className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-white hover:text-violet-200">Play today&apos;s pick <ArrowRight size={14} /></Link>
  </div>;
}
