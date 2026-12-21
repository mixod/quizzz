"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, LoaderCircle, Pencil, Plus, Save, Trash2, Users } from "lucide-react";

type Category = { name: string; slug: string };
type Question = {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  explanation: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  quiz: { id: string; category: { name: string; slug: string } };
};
type User = { id: string; username: string; name: string; email: string; role: "USER" | "ADMIN"; _count: { attempts: number } };
type Stats = { users: number; quizzes: number; questions: number; attempts: number; averageScore: number };
type AdminQuiz = { id: string; title: string; category: { name: string; slug: string }; difficulty: "EASY" | "MEDIUM" | "HARD"; description: string; featured: boolean; _count: { questions: number; attempts: number } };
type Challenge = { id: string; title: string; description: string; quizId: string; startDate: string; endDate: string; quiz: { title: string; category: { name: string } }; _count: { participants: number } };
type QuestionForm = Omit<Question, "id" | "quiz"> & { categorySlug: string; quizId: string };
const blankQuestion: QuestionForm = { categorySlug: "", quizId: "", questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A", explanation: "", difficulty: "MEDIUM" };
const blankChallenge = { title: "", description: "", quizId: "", startDate: "", endDate: "" };
type QuizForm = { categorySlug: string; title: string; description: string; difficulty: "EASY" | "MEDIUM" | "HARD" };
const blankQuiz: QuizForm = { categorySlug: "", title: "", description: "", difficulty: "MEDIUM" };

export function AdminDashboard() {
  const [tab, setTab] = useState<"questions" | "quizzes" | "categories" | "challenges" | "users" | "overview">("questions");
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [adminQuizzes, setAdminQuizzes] = useState<AdminQuiz[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [form, setForm] = useState<QuestionForm>(blankQuestion);
  const [editing, setEditing] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "", description: "" });
  const [challengeForm, setChallengeForm] = useState(blankChallenge);
  const [editingChallenge, setEditingChallenge] = useState<string | null>(null);
  const [quizForm, setQuizForm] = useState(blankQuiz);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const [questionResponse, userResponse, statsResponse] = await Promise.all([
        fetch("/api/admin/questions"), fetch("/api/admin/users"), fetch("/api/admin/stats"),
      ]);
      const questionData = await questionResponse.json();
      const userData = await userResponse.json();
      const statsData = await statsResponse.json();
      const challengeResponse = await fetch("/api/admin/challenges");
      const challengeData = await challengeResponse.json();
      const quizResponse = await fetch("/api/admin/quizzes");
      const quizData = await quizResponse.json();
      if (!questionResponse.ok) throw new Error(questionData.error ?? "Could not load question data.");
      if (!userResponse.ok) throw new Error(userData.error ?? "Could not load user data.");
      if (!statsResponse.ok) throw new Error(statsData.error ?? "Could not load statistics.");
      if (!challengeResponse.ok) throw new Error(challengeData.error ?? "Could not load challenge data.");
      if (!quizResponse.ok) throw new Error(quizData.error ?? "Could not load quiz data.");
      setQuestions(questionData.questions);
      setCategories(questionData.categories);
      setUsers(userData.users);
      setStats(statsData);
      setChallenges(challengeData.challenges);
      setAdminQuizzes(quizData.quizzes);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Admin data could not be loaded.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function saveQuestion(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(editing ? `/api/admin/questions/${editing}` : "/api/admin/questions", {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save question.");
      setForm({ ...blankQuestion, categorySlug: form.categorySlug });
      setEditing(null);
      setMessage(editing ? "Question updated." : "Question added.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save question."); }
    finally { setBusy(false); }
  }

  async function deleteQuestion(question: Question) {
    if (!window.confirm("Delete this question? This cannot be undone.")) return;
    const response = await fetch(`/api/admin/questions/${question.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error ?? "Could not delete question."); return; }
    setMessage("Question deleted.");
    await load();
  }

  async function saveCategory(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/admin/categories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(categoryForm) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save category.");
      setCategoryForm({ name: "", slug: "", description: "" });
      setMessage("Category added.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save category."); }
    finally { setBusy(false); }
  }

  async function saveChallenge(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const payload = {
        ...challengeForm,
        startDate: new Date(challengeForm.startDate).toISOString(),
        endDate: new Date(challengeForm.endDate).toISOString(),
      };
      const response = await fetch(editingChallenge ? `/api/admin/challenges/${editingChallenge}` : "/api/admin/challenges", {
        method: editingChallenge ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save challenge.");
      setChallengeForm(blankChallenge);
      setEditingChallenge(null);
      setMessage(editingChallenge ? "Challenge updated." : "Challenge created.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save challenge."); }
    finally { setBusy(false); }
  }

  async function saveQuiz(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/quizzes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(quizForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not create quiz.");
      setQuizForm(blankQuiz);
      setMessage("Quiz created. Add questions in the Question bank tab.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create quiz."); }
    finally { setBusy(false); }
  }

  async function toggleFeatured(quiz: AdminQuiz) {
    const response = await fetch("/api/admin/quizzes", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quizId: quiz.id, featured: !quiz.featured }),
    });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error ?? "Could not update featured status."); return; }
    setMessage(`${quiz.title} ${quiz.featured ? "removed from" : "added to"} featured quizzes.`);
    await load();
  }

  function editChallenge(challenge: Challenge) {
    setEditingChallenge(challenge.id);
    setChallengeForm({
      title: challenge.title,
      description: challenge.description,
      quizId: challenge.quizId,
      startDate: new Date(challenge.startDate).toISOString().slice(0, 16),
      endDate: new Date(challenge.endDate).toISOString().slice(0, 16),
    });
  }

  async function deleteChallenge(challenge: Challenge) {
    if (!window.confirm(`Delete challenge “${challenge.title}”?`)) return;
    const response = await fetch(`/api/admin/challenges/${challenge.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error ?? "Could not delete challenge."); return; }
    setMessage("Challenge deleted.");
    await load();
  }

  async function changeRole(user: User) {
    const role = user.role === "ADMIN" ? "USER" : "ADMIN";
    if (!window.confirm(`Change ${user.name}'s role to ${role}?`)) return;
    const response = await fetch("/api/admin/users", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId: user.id, role }) });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error ?? "Could not update role."); return; }
    setMessage(`${user.name} is now ${role.toLowerCase()}.`);
    await load();
  }

  function editQuestion(question: Question) {
    setEditing(question.id);
    setForm({
      categorySlug: question.quiz.category.slug,
      quizId: question.quiz.id,
      questionText: question.questionText,
      optionA: question.optionA,
      optionB: question.optionB,
      optionC: question.optionC,
      optionD: question.optionD,
      correctOption: question.correctOption,
      explanation: question.explanation,
      difficulty: question.difficulty,
    });
    setTab("questions");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const inputClass = "mt-1.5 w-full rounded-lg border border-white/10 bg-[#15131d] px-3 py-2.5 text-xs text-white outline-none focus:border-violet-300/40";
  return <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
    <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> Home</Link>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-medium uppercase tracking-[.17em] text-violet-300">SurSathi control room</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Admin dashboard</h1><p className="mt-2 text-sm text-zinc-500">Manage the music knowledge base and community.</p></div><button onClick={() => void load()} className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/[.04]">Refresh data</button></div>
    {stats && <div className="mb-7 grid grid-cols-2 gap-3 md:grid-cols-5">{[["Members", stats.users], ["Quizzes", stats.quizzes], ["Questions", stats.questions], ["Attempts", stats.attempts], ["Avg. score", `${stats.averageScore}%`]].map(([label, value]) => <div key={label} className="glass rounded-xl p-4"><p className="text-xl font-semibold">{value}</p><p className="mt-1 text-[10px] text-zinc-500">{label}</p></div>)}</div>}
    <div className="mb-5 flex flex-wrap gap-2">{([["questions", "Question bank"], ["quizzes", "Quizzes"], ["categories", "Categories"], ["challenges", "Challenges"], ["users", "Users"], ["overview", "Overview"]] as const).map(([key, title]) => <button key={key} onClick={() => setTab(key)} className={`rounded-full border px-4 py-2 text-xs transition ${tab === key ? "border-violet-300/25 bg-violet-300/10 text-violet-100" : "border-white/[.07] text-zinc-400 hover:text-white"}`}>{title}</button>)}</div>
    {message && <p role="status" className={`mb-4 rounded-lg border px-4 py-3 text-xs ${message.toLowerCase().includes("could not") || message.toLowerCase().includes("cannot") ? "border-rose-400/15 bg-rose-400/[.05] text-rose-200" : "border-emerald-400/15 bg-emerald-400/[.05] text-emerald-200"}`}>{message}</p>}
    {loading ? <div className="flex min-h-60 items-center justify-center text-violet-200"><LoaderCircle className="animate-spin" /></div> : <>
      {tab === "questions" && <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <form onSubmit={saveQuestion} className="glass h-fit rounded-2xl p-5">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-medium">{editing ? "Edit question" : "Add a question"}</h2><p className="mt-1 text-[10px] text-zinc-500">Four options, one verified answer.</p></div>{editing && <button type="button" onClick={() => { setEditing(null); setForm(blankQuestion); }} className="text-xs text-zinc-400">Cancel</button>}</div>
          <label className="block text-[11px] text-zinc-400">Category<select required value={form.categorySlug} onChange={(event) => setForm({ ...form, categorySlug: event.target.value, quizId: "" })} className={inputClass}><option value="">Select a category</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label>
          <label className="mt-4 block text-[11px] text-zinc-400">Quiz<select value={form.quizId} onChange={(event) => setForm({ ...form, quizId: event.target.value })} className={inputClass}><option value="">Create or use category quiz</option>{adminQuizzes.filter((quiz) => quiz.category.slug === form.categorySlug).map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.title}</option>)}</select></label>
          <label className="mt-4 block text-[11px] text-zinc-400">Question<textarea required minLength={10} maxLength={500} rows={3} value={form.questionText} onChange={(event) => setForm({ ...form, questionText: event.target.value })} className={inputClass} /></label>
          <div className="mt-4 grid grid-cols-2 gap-3">{(["A", "B", "C", "D"] as const).map((letter) => <label key={letter} className="block text-[11px] text-zinc-400">Option {letter}<input required maxLength={200} value={form[`option${letter}`]} onChange={(event) => setForm({ ...form, [`option${letter}`]: event.target.value })} className={inputClass} /></label>)}</div>
          <div className="mt-4 grid grid-cols-2 gap-3"><label className="block text-[11px] text-zinc-400">Correct option<select value={form.correctOption} onChange={(event) => setForm({ ...form, correctOption: event.target.value as QuestionForm["correctOption"] })} className={inputClass}>{["A", "B", "C", "D"].map((letter) => <option key={letter} value={letter}>{letter}</option>)}</select></label><label className="block text-[11px] text-zinc-400">Difficulty<select value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value as QuestionForm["difficulty"] })} className={inputClass}>{["EASY", "MEDIUM", "HARD"].map((level) => <option key={level} value={level}>{level}</option>)}</select></label></div>
          <label className="mt-4 block text-[11px] text-zinc-400">Explanation<textarea required minLength={10} maxLength={1000} rows={2} value={form.explanation} onChange={(event) => setForm({ ...form, explanation: event.target.value })} className={inputClass} /></label>
          <button disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 text-xs font-semibold text-[#15121c] disabled:opacity-60">{busy ? <LoaderCircle size={14} className="animate-spin" /> : editing ? <Save size={14} /> : <Plus size={14} />}{editing ? "Save changes" : "Add question"}</button>
        </form>
        <div className="glass overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-white/[.06] px-5 py-4"><h2 className="text-sm font-medium">Question bank</h2><span className="text-[10px] text-zinc-500">{questions.length} shown</span></div>
          <div className="max-h-[760px] divide-y divide-white/[.05] overflow-y-auto">{questions.map((question) => <div key={question.id} className="flex items-start gap-3 px-5 py-4"><span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-400/[.08] text-violet-200"><BookOpen size={15} /></span><div className="min-w-0 flex-1"><p className="text-xs font-medium leading-5">{question.questionText}</p><p className="mt-1 text-[10px] text-zinc-500">{question.quiz.category.name} · {question.difficulty.toLowerCase()}</p></div><button onClick={() => editQuestion(question)} aria-label="Edit question" className="rounded-md p-2 text-zinc-500 hover:bg-white/[.06] hover:text-white"><Pencil size={14} /></button><button onClick={() => void deleteQuestion(question)} aria-label="Delete question" className="rounded-md p-2 text-zinc-500 hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={14} /></button></div>)}</div>
        </div>
      </div>}
      {tab === "categories" && <div className="grid gap-5 md:grid-cols-[.75fr_1.25fr]">
        <form onSubmit={saveCategory} className="glass h-fit rounded-2xl p-5"><h2 className="font-medium">Create a category</h2><label className="mt-5 block text-[11px] text-zinc-400">Name<input required minLength={2} maxLength={60} value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} className={inputClass} /></label><label className="mt-4 block text-[11px] text-zinc-400">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={80} value={categoryForm.slug} onChange={(event) => setCategoryForm({ ...categoryForm, slug: event.target.value })} className={inputClass} /></label><label className="mt-4 block text-[11px] text-zinc-400">Description<textarea required minLength={10} maxLength={300} value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} className={inputClass} /></label><button disabled={busy} className="mt-5 w-full rounded-lg bg-white py-3 text-xs font-semibold text-[#15121c]">Add category</button></form>
        <div className="glass rounded-2xl p-5"><h2 className="mb-4 text-sm font-medium">Available categories</h2><div className="grid gap-3 sm:grid-cols-2">{categories.map((category) => <div key={category.slug} className="rounded-xl border border-white/[.06] bg-white/[.02] p-4"><p className="text-sm font-medium">{category.name}</p><p className="mt-1 text-[10px] text-zinc-500">/{category.slug}</p></div>)}</div></div>
      </div>}
      {tab === "quizzes" && <div className="grid gap-5 lg:grid-cols-[.75fr_1.25fr]">
        <form onSubmit={saveQuiz} className="glass h-fit rounded-2xl p-5"><h2 className="font-medium">Create a quiz</h2><label className="mt-5 block text-[11px] text-zinc-400">Category<select required value={quizForm.categorySlug} onChange={(event) => setQuizForm({ ...quizForm, categorySlug: event.target.value })} className={inputClass}><option value="">Select a category</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label><label className="mt-4 block text-[11px] text-zinc-400">Title<input required minLength={3} maxLength={100} value={quizForm.title} onChange={(event) => setQuizForm({ ...quizForm, title: event.target.value })} className={inputClass} /></label><label className="mt-4 block text-[11px] text-zinc-400">Description<textarea required minLength={10} maxLength={500} value={quizForm.description} onChange={(event) => setQuizForm({ ...quizForm, description: event.target.value })} className={inputClass} /></label><label className="mt-4 block text-[11px] text-zinc-400">Default difficulty<select value={quizForm.difficulty} onChange={(event) => setQuizForm({ ...quizForm, difficulty: event.target.value as typeof quizForm.difficulty })} className={inputClass}>{["EASY", "MEDIUM", "HARD"].map((level) => <option key={level} value={level}>{level}</option>)}</select></label><button disabled={busy} className="mt-5 w-full rounded-lg bg-white py-3 text-xs font-semibold text-[#15121c] disabled:opacity-50">Create quiz</button></form>
        <div className="glass rounded-2xl p-5"><h2 className="mb-4 text-sm font-medium">Featured and community quizzes</h2><div className="space-y-3">{adminQuizzes.map((quiz) => <div key={quiz.id} className="flex items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.02] p-4"><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{quiz.title}</p><p className="mt-1 text-[10px] text-zinc-500">{quiz.category.name} · {quiz._count.questions} questions · {quiz._count.attempts} plays</p></div><button onClick={() => void toggleFeatured(quiz)} className={`rounded-full border px-3 py-2 text-[10px] ${quiz.featured ? "border-amber-300/20 bg-amber-300/[.07] text-amber-200" : "border-white/[.08] text-zinc-400 hover:text-white"}`}>{quiz.featured ? "Featured" : "Feature quiz"}</button></div>)}</div></div>
      </div>}
      {tab === "challenges" && <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <form onSubmit={saveChallenge} className="glass h-fit rounded-2xl p-5"><div className="flex items-center justify-between"><h2 className="font-medium">{editingChallenge ? "Edit challenge" : "Create a challenge"}</h2>{editingChallenge && <button type="button" onClick={() => { setEditingChallenge(null); setChallengeForm(blankChallenge); }} className="text-xs text-zinc-400">Cancel</button>}</div>
          <label className="mt-5 block text-[11px] text-zinc-400">Title<input required minLength={3} maxLength={100} value={challengeForm.title} onChange={(event) => setChallengeForm({ ...challengeForm, title: event.target.value })} className={inputClass} /></label>
          <label className="mt-4 block text-[11px] text-zinc-400">Description<textarea required minLength={10} maxLength={500} value={challengeForm.description} onChange={(event) => setChallengeForm({ ...challengeForm, description: event.target.value })} className={inputClass} /></label>
          <label className="mt-4 block text-[11px] text-zinc-400">Quiz<select required value={challengeForm.quizId} onChange={(event) => setChallengeForm({ ...challengeForm, quizId: event.target.value })} className={inputClass}><option value="">Select a quiz</option>{adminQuizzes.map((quiz) => <option key={quiz.id} value={quiz.id}>{quiz.category.name} — {quiz.title}</option>)}</select></label>
          <div className="mt-4 grid grid-cols-2 gap-3"><label className="block text-[11px] text-zinc-400">Starts<input required type="datetime-local" value={challengeForm.startDate} onChange={(event) => setChallengeForm({ ...challengeForm, startDate: event.target.value })} className={inputClass} /></label><label className="block text-[11px] text-zinc-400">Ends<input required type="datetime-local" value={challengeForm.endDate} onChange={(event) => setChallengeForm({ ...challengeForm, endDate: event.target.value })} className={inputClass} /></label></div>
          <button disabled={busy || adminQuizzes.length === 0} className="mt-5 w-full rounded-lg bg-white py-3 text-xs font-semibold text-[#15121c] disabled:opacity-50">{busy ? "Saving…" : editingChallenge ? "Save changes" : "Create challenge"}</button>
        </form>
        <div className="glass rounded-2xl p-5"><h2 className="mb-4 text-sm font-medium">Scheduled challenges</h2>{challenges.length === 0 ? <p className="py-8 text-center text-xs text-zinc-500">No challenges have been created.</p> : <div className="space-y-3">{challenges.map((challenge) => <div key={challenge.id} className="rounded-xl border border-white/[.06] bg-white/[.02] p-4"><div className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="text-sm font-medium">{challenge.title}</p><p className="mt-1 text-[10px] text-zinc-500">{challenge.quiz.category.name} · {challenge._count.participants} participants</p><p className="mt-1 text-[10px] text-zinc-500">{new Date(challenge.startDate).toLocaleString()} — {new Date(challenge.endDate).toLocaleString()}</p></div><button onClick={() => editChallenge(challenge)} className="rounded-md p-2 text-zinc-500 hover:bg-white/[.06] hover:text-white"><Pencil size={14} /></button><button onClick={() => void deleteChallenge(challenge)} className="rounded-md p-2 text-zinc-500 hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={14} /></button></div></div>)}</div>}</div>
      </div>}
      {tab === "users" && <div className="glass overflow-hidden rounded-2xl"><div className="border-b border-white/[.06] px-5 py-4"><h2 className="text-sm font-medium">Community members</h2></div><div className="divide-y divide-white/[.05]">{users.map((user) => <div key={user.id} className="flex flex-wrap items-center gap-3 px-5 py-4"><span className="flex size-9 items-center justify-center rounded-full bg-violet-400/10 text-xs font-semibold text-violet-200">{user.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{user.name} <span className="font-normal text-zinc-500">@{user.username}</span></p><p className="mt-1 truncate text-[10px] text-zinc-500">{user.email} · {user._count.attempts} quizzes</p></div><span className="rounded-full border border-white/[.08] px-2.5 py-1 text-[9px] text-zinc-400">{user.role}</span><button onClick={() => void changeRole(user)} className="rounded-lg border border-white/[.08] px-3 py-2 text-[10px] text-zinc-300 hover:bg-white/[.05]">Change role</button></div>)}</div></div>}
      {tab === "overview" && <div className="glass rounded-2xl p-7"><div className="flex size-11 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200"><Users size={20} /></div><h2 className="mt-5 text-xl font-semibold">The community is growing.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Review user activity, quiz participation, and overall score trends in the statistics above. Promote a trusted member to administrator from the Users tab.</p><p className="mt-4 text-xs text-zinc-500">Admin routes verify your role on every request. Passwords and correct answers are never included in the admin user list.</p></div>}
    </>}
  </main>;
}
