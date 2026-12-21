import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Headphones, X } from "lucide-react";
import { openSharedResult } from "@/lib/share-result";

export default async function SharedResultPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let result;
  try { result = openSharedResult(token); } catch { notFound(); }
  return <main className="min-h-screen px-5 py-10 sm:px-8 sm:py-14">
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> SurSathi home</Link>
      <div className="glass relative overflow-hidden rounded-[28px] p-7 sm:p-10">
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-violet-500/10 blur-[80px]" />
        <div className="relative flex items-center gap-3 text-xs font-medium uppercase tracking-[.16em] text-violet-200"><Headphones size={17} /> A SurSathi listening room</div>
        <h1 className="relative mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">A music moment worth sharing.</h1>
        <p className="relative mt-2 text-sm text-zinc-400">{result.category} · {result.difficulty.toLowerCase()} level</p>
        <div className="relative mt-8 flex items-end gap-3"><span className="text-6xl font-semibold tracking-tight">{result.percentage}%</span><span className="mb-2 text-sm text-zinc-400">{result.score} out of {result.totalQuestions} correct</span></div>
        <div className="relative mt-7 flex flex-wrap gap-3">
          <Link href="/quiz" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#15121c] transition hover:bg-violet-100">Take your own quiz</Link>
          <Link href="/register" className="rounded-full border border-white/10 px-5 py-3 text-sm text-white transition hover:bg-white/[.06]">Join the community</Link>
        </div>
      </div>
      <h2 className="mb-4 mt-8 text-lg font-semibold">Question replay</h2>
      <div className="space-y-3">{result.review.map((answer, index) => <article key={`${answer.id}-${index}`} className="glass rounded-xl p-4">
        <div className="flex gap-3"><span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${answer.correct ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{answer.correct ? <Check size={13} /> : <X size={13} />}</span><div><p className="text-sm font-medium leading-6">{answer.questionText}</p><p className="mt-2 text-xs text-zinc-400">Correct answer: <span className="text-emerald-200">{answer.options[["A", "B", "C", "D"].indexOf(answer.correctOption)]}</span></p><p className="mt-2 text-xs leading-5 text-zinc-500">{answer.explanation}</p></div></div>
      </article>)}</div>
    </div>
  </main>;
}
