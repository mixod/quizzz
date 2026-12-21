"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Headphones, LogOut, Menu, X } from "lucide-react";

type User = { name: string; username: string; role: "USER" | "ADMIN" };

export function Navigation() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      if (data.user) setUser(data.user);
    }).catch(() => undefined);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  const links = [
    { href: "/#categories", label: "Explore" },
    { href: "/quizzes", label: "Quizzes" },
    { href: "/leaderboard", label: "Leaderboard" },
  ];

  return (
    <header className="relative z-30 border-b border-white/[.06] bg-[#09080f]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-3" aria-label="SurSathi home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-rose-500 shadow-lg shadow-violet-900/30">
            <Headphones size={20} strokeWidth={2.2} />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight">SurSathi</span>
            <span className="hidden text-[10px] tracking-[.13em] text-zinc-500 sm:block">NEPALI MUSIC COMMUNITY</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((link) => <Link key={link.href} href={link.href} className="text-sm text-zinc-400 transition hover:text-white">{link.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link href="/profile" className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] py-2 pl-2 pr-4 text-sm hover:bg-white/[.08]">
                <span className="flex size-7 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-200">{user.name.slice(0, 1).toUpperCase()}</span>
                <span>{user.name}</span>
              </Link>
              {user.role === "ADMIN" && <Link href="/admin" className="text-sm text-violet-300 hover:text-violet-200">Admin</Link>}
              <button onClick={logout} aria-label="Log out" className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"><LogOut size={17} /></button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-sm text-zinc-300 hover:text-white">Log in</Link>
              <Link href="/register" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#15121c] transition hover:bg-violet-100">Join the community</Link>
            </>
          )}
        </div>
        <button className="rounded-lg p-2 text-zinc-300 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {menuOpen && <div className="border-t border-white/[.06] bg-[#0d0b14] px-5 py-5 md:hidden">
        <nav className="mx-auto flex max-w-[1440px] flex-col gap-4">
          {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="text-sm text-zinc-300">{link.label}</Link>)}
          <div className="mt-2 flex gap-3 border-t border-white/[.06] pt-4">
            {user ? <><Link href="/profile" className="text-sm text-zinc-300">Hi, {user.name}</Link><button onClick={logout} className="text-sm text-zinc-400">Log out</button></> : <><Link href="/login" className="text-sm text-zinc-300">Log in</Link><Link href="/register" className="text-sm text-violet-300">Join the community</Link></>}
          </div>
        </nav>
      </div>}
    </header>
  );
}
