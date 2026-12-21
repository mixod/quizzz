"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, Search, SlidersHorizontal } from "lucide-react";
import { categories } from "@/lib/categories";

type QuizCard = {
  id: string;
  title: string;
  description: string;
  category: { name: string; slug: string };
  difficulty: string;
  questions: number;
  plays: number;
  rating: number | null;
  userRating: number | null;
};
type CategoryOption = { slug: string; name: string };

export function QuizCatalog() {
  const [values, setValues] = useState({ q: "", category: "", difficulty: "", sort: "popular" });
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>(categories.map(({ slug, name }) => ({ slug, name })));
  const [quizzes, setQuizzes] = useState<QuizCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ratingMessage, setRatingMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetch("/api/categories").then(async (response) => {
        const data = await response.json();
        if (response.ok) setCategoryOptions(data.categories);
      }).catch((reason) => console.error("Could not load category filters.", reason));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const search = useCallback(async (filters = values) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
      const response = await fetch(`/api/quizzes?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load quizzes.");
      setQuizzes(data.quizzes);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load quizzes.");
    } finally { setLoading(false); }
  }, [values]);

  useEffect(() => {
    const timer = window.setTimeout(() => void search(), 0);
    return () => window.clearTimeout(timer);
  }, [search]);

  function submit(event: FormEvent) {
    event.preventDefault();
    void search();
  }

  async function rateQuiz(quizId: string, rating: number) {
    const response = await fetch("/api/quizzes/rating", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quizId, rating }),
    });
    const data = await response.json();
    if (!response.ok) {
      setRatingMessage(data.error ?? "Could not save your rating.");
      return;
    }
    setRatingMessage("Your rating is saved.");
    void search();
  }

  return <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> Home</Link>
    <div><p className="text-xs font-medium uppercase tracking-[.17em] text-violet-300">Find your next round</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Explore quizzes</h1><p className="mt-2 text-sm text-zinc-400">Search by artist, song, band, genre, or explore a category.</p></div>
    <form onSubmit={submit} className="glass mt-7 grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_.8fr_1fr_auto]">
      <label className="relative block"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" /><input value={values.q} onChange={(event) => setValues({ ...values, q: event.target.value })} placeholder="Artist, song, band…" className="w-full rounded-xl border border-white/[.08] bg-black/10 py-3 pl-10 pr-3 text-xs text-white outline-none placeholder:text-zinc-600 focus:border-violet-300/30" /></label>
      <select aria-label="Category" value={values.category} onChange={(event) => setValues({ ...values, category: event.target.value })} className="rounded-xl border border-white/[.08] bg-[#15131d] px-3 py-3 text-xs text-zinc-300 outline-none"><option value="">All categories</option>{categoryOptions.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select>
      <select aria-label="Difficulty" value={values.difficulty} onChange={(event) => setValues({ ...values, difficulty: event.target.value })} className="rounded-xl border border-white/[.08] bg-[#15131d] px-3 py-3 text-xs text-zinc-300 outline-none"><option value="">All levels</option>{["EASY", "MEDIUM", "HARD"].map((difficulty) => <option key={difficulty} value={difficulty}>{difficulty[0] + difficulty.slice(1).toLowerCase()}</option>)}</select>
      <select aria-label="Sort quizzes" value={values.sort} onChange={(event) => setValues({ ...values, sort: event.target.value })} className="rounded-xl border border-white/[.08] bg-[#15131d] px-3 py-3 text-xs text-zinc-300 outline-none"><option value="popular">Popularity</option><option value="newest">Newest</option><option value="highest-rated">Highest rated</option><option value="most-played">Most played</option></select>
      <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-semibold text-[#15121c] transition hover:bg-violet-100"><SlidersHorizontal size={14} /> Search</button>
    </form>
    {error && <p role="alert" className="mt-5 text-sm text-rose-300">{error}</p>}
    {ratingMessage && <p role="status" className="mt-4 text-xs text-violet-200">{ratingMessage}</p>}
    {loading ? <div className="flex min-h-56 items-center justify-center text-violet-200"><LoaderCircle className="animate-spin" /></div> : quizzes.length === 0 ? <div className="glass mt-6 rounded-2xl px-5 py-14 text-center"><p className="text-sm text-zinc-400">No quizzes found for these filters.</p><button onClick={() => { const clean = { q: "", category: "", difficulty: "", sort: "popular" }; setValues(clean); void search(clean); }} className="mt-3 text-xs text-violet-200">Clear filters</button></div> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{quizzes.map((quiz) => <article key={quiz.id} className="glass flex flex-col rounded-2xl p-5"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-violet-400/[.08] px-3 py-1.5 text-[10px] text-violet-200">{quiz.category.name}</span><span className="text-[10px] uppercase text-zinc-500">{quiz.difficulty.toLowerCase()}</span></div><h2 className="mt-5 text-lg font-semibold">{quiz.title}</h2><p className="mt-2 min-h-10 text-xs leading-5 text-zinc-400">{quiz.description}</p><div className="mt-5 flex items-center gap-4 text-[10px] text-zinc-500"><span>{quiz.questions} questions</span><span>{quiz.plays} plays</span>{quiz.rating !== null && <span>{quiz.rating}/5 rating</span>}</div><div className="mt-4 flex items-center justify-between"><span className="text-[10px] text-zinc-500">Rate this quiz</span><div className="flex gap-1">{[1, 2, 3, 4, 5].map((rating) => <button key={rating} onClick={() => void rateQuiz(quiz.id, rating)} aria-label={`Rate ${rating} out of 5`} className={`text-sm transition hover:scale-110 ${rating <= (quiz.userRating ?? 0) ? "text-amber-200" : "text-zinc-700 hover:text-amber-200"}`}>★</button>)}</div></div><Link href={`/quiz?category=${quiz.category.slug}${quiz.id.startsWith("local-") ? "" : `&quizId=${encodeURIComponent(quiz.id)}`}`} className="mt-5 inline-flex items-center gap-2 border-t border-white/[.06] pt-4 text-xs font-medium text-white hover:text-violet-200">Start this quiz <ArrowRight size={14} /></Link></article>)}</div>}
  </main>;
}
