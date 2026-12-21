"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones, LoaderCircle } from "lucide-react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [values, setValues] = useState({ username: "", name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not continue.");
      router.push("/profile");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="flex min-h-screen items-center justify-center px-5 py-12">
    <div className="absolute inset-0 -z-10 overflow-hidden"><div className="absolute -left-20 top-0 size-96 rounded-full bg-violet-600/[.1] blur-[110px]" /><div className="absolute -bottom-20 right-0 size-96 rounded-full bg-rose-500/[.07] blur-[110px]" /></div>
    <div className="w-full max-w-[440px]">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={15} /> Back home</Link>
      <div className="glass rounded-[28px] p-7 sm:p-9">
        <Link href="/" className="mb-7 inline-flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-rose-500"><Headphones size={21} /></span><span className="text-sm font-bold">SurSathi</span></Link>
        <h1 className="text-2xl font-semibold tracking-tight">{isRegister ? "Find your people." : "Welcome back."}</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">{isRegister ? "Join the community and keep every great round in your history." : "Pick up where your next favorite music fact is waiting."}</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {isRegister && <>
            <label className="block text-xs text-zinc-400">Your name<input required minLength={2} maxLength={60} value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} autoComplete="name" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.025] px-4 py-3 text-sm text-white outline-none focus:border-violet-300/40" /></label>
            <label className="block text-xs text-zinc-400">Username<input required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={values.username} onChange={(event) => setValues({ ...values, username: event.target.value })} autoComplete="username" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.025] px-4 py-3 text-sm text-white outline-none focus:border-violet-300/40" /></label>
          </>}
          <label className="block text-xs text-zinc-400">Email address<input required type="email" maxLength={254} value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} autoComplete="email" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.025] px-4 py-3 text-sm text-white outline-none focus:border-violet-300/40" /></label>
          <label className="block text-xs text-zinc-400">Password<input required type="password" minLength={isRegister ? 8 : 1} maxLength={72} value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} autoComplete={isRegister ? "new-password" : "current-password"} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.025] px-4 py-3 text-sm text-white outline-none focus:border-violet-300/40" /></label>
          {error && <p role="alert" className="text-xs leading-5 text-rose-300">{error}</p>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-semibold text-[#15121c] transition hover:bg-violet-100 disabled:opacity-60">{loading && <LoaderCircle size={16} className="animate-spin" />}{isRegister ? "Create your account" : "Log in"}</button>
        </form>
        <p className="mt-6 text-center text-xs text-zinc-500">{isRegister ? "Already part of the community?" : "New to SurSathi?"} <Link href={isRegister ? "/login" : "/register"} className="font-medium text-violet-200 hover:text-violet-100">{isRegister ? "Log in" : "Create an account"}</Link></p>
      </div>
      <p className="mt-5 text-center text-[10px] leading-5 text-zinc-600">Your password is securely hashed and never stored in plain text.</p>
    </div>
  </main>;
}
