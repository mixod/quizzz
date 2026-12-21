import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowDown, ArrowRight, AudioLines, AudioWaveform, BookOpen, Clock3,
  Flame, Guitar, Headphones, Mic2, Music2, Radio, Sparkles, Trophy, Users, Waves,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { WeeklyChallenge } from "@/components/weekly-challenge";
import { CommunityPulse } from "@/components/community-pulse";
import { DailyPick } from "@/components/daily-pick";
import { categories } from "@/lib/categories";
import { questionBank } from "@/lib/question-bank";
import { prisma } from "@/lib/prisma";

const iconMap = { Mic2, Music2, Radio, Waves, AudioLines, Guitar, AudioWaveform, BookOpen, Clock3, Trophy };
const categoryStyles = ["bg-violet-400", "bg-pink-400", "bg-sky-400", "bg-amber-400", "bg-emerald-400", "bg-red-400", "bg-blue-400", "bg-purple-400", "bg-yellow-400", "bg-rose-400"];
type HomeCategory = { slug: string; name: string; description: string; icon: string; color: string; questionCount: number };
const featured = [
  { eyebrow: "THE ESSENTIALS", title: "Voices of Nepal", description: "From timeless playback legends to the voices defining a new generation.", category: "artists", questions: "UP TO 10 QUESTIONS", art: "from-violet-600/50 via-indigo-600/20 to-[#17121f]", symbol: "♫", icon: Mic2, badge: "ARTIST STORIES" },
  { eyebrow: "GUITARS & GOOD TIMES", title: "Nepali Rock Anthems", description: "How well do you know the bands that turned up the volume?", category: "nepali-rock", questions: "UP TO 10 QUESTIONS", art: "from-red-600/45 via-orange-600/15 to-[#1b1314]", symbol: "♪", icon: Guitar, badge: "NEPALI ROCK" },
  { eyebrow: "ROOTS & RHYTHM", title: "Folk Notes", description: "A journey through the instruments and traditions behind the sound.", category: "nepali-folk-music", questions: "UP TO 10 QUESTIONS", art: "from-emerald-600/35 via-teal-500/10 to-[#111a18]", symbol: "♫", icon: Waves, badge: "FOLK TRADITIONS" },
];

export default async function Home() {
  await connection();
  const totalQuestions = questionBank.length;
  let homeCategories: HomeCategory[] = categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    description: category.description,
    icon: category.icon,
    color: category.color,
    questionCount: questionBank.filter((question) => question.category === category.name).length,
  }));
  if (process.env.DATABASE_URL) {
    try {
      const savedCategories = await prisma.category.findMany({
        include: { quizzes: { select: { _count: { select: { questions: true } } } } },
        orderBy: { name: "asc" },
      });
      homeCategories = savedCategories.map((category, index) => {
        const defaults = categories.find((item) => item.slug === category.slug);
        const fallbackColors = ["from-violet-500/20 to-indigo-500/10", "from-pink-500/20 to-rose-500/10", "from-cyan-500/20 to-blue-500/10", "from-amber-500/20 to-orange-500/10", "from-emerald-500/20 to-teal-500/10"];
        return {
          slug: category.slug,
          name: category.name,
          description: category.description,
          icon: defaults?.icon ?? "Music2",
          color: defaults?.color ?? fallbackColors[index % fallbackColors.length],
          questionCount: category.quizzes.reduce((total, quiz) => total + quiz._count.questions, 0),
        };
      });
    } catch (error) {
      console.error("Homepage category lookup failed.", error);
    }
  }
  return (
    <main className="min-h-screen overflow-hidden">
      <Navigation />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <section className="relative grid min-h-[620px] items-center gap-8 pb-16 pt-16 lg:min-h-[650px] lg:grid-cols-[1.05fr_.95fr] lg:pb-24 lg:pt-12">
          <div className="pointer-events-none absolute -left-48 top-12 size-[540px] rounded-full bg-violet-700/[.09] blur-[120px]" />
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[.07] px-3.5 py-2 text-[11px] font-medium tracking-wide text-violet-200">
              <span className="size-1.5 rounded-full bg-rose-400 shadow-[0_0_10px_2px_rgba(251,113,133,.4)]" />
              A home for Nepali music lovers
            </div>
            <h1 className="max-w-[720px] text-[clamp(3.2rem,7vw,6.3rem)] font-semibold leading-[.99] tracking-[-.065em] text-white">
              How well do you know <span className="bg-gradient-to-r from-violet-300 via-fuchsia-200 to-rose-300 bg-clip-text text-transparent">Nepali music?</span>
            </h1>
            <p className="mt-7 max-w-[540px] text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
              Explore the songs, legends, bands, and musical history that bring us together. Play a round, discover a story, find your people.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/quiz" className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#111018] transition hover:-translate-y-0.5 hover:bg-violet-100">
                Start a quiz <ArrowRight size={17} className="transition group-hover:translate-x-1" />
              </Link>
              <Link href="#categories" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.035] px-6 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[.07]">
                Explore categories <ArrowDown size={15} />
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-6 border-t border-white/[.07] pt-6">
              <div><p className="text-xl font-semibold text-white">{totalQuestions}+</p><p className="mt-1 text-[11px] text-zinc-500">curated questions</p></div>
              <span className="h-8 w-px bg-white/10" />
              <div><p className="text-xl font-semibold text-white">10</p><p className="mt-1 text-[11px] text-zinc-500">music worlds</p></div>
              <span className="h-8 w-px bg-white/10" />
              <div><p className="text-xl font-semibold text-white">Made for us</p><p className="mt-1 text-[11px] text-zinc-500">from Nepal, with love</p></div>
            </div>
          </div>

          <div className="relative mx-auto flex h-[390px] w-full max-w-[550px] items-center justify-center sm:h-[480px]">
            <div className="absolute inset-5 rounded-full border border-white/[.045]" />
            <div className="absolute inset-14 rounded-full border border-dashed border-violet-300/[.12]" />
            <div className="absolute left-[12%] top-[15%] size-2 rounded-full bg-rose-300/80 shadow-[0_0_20px_5px_rgba(251,113,133,.28)]" />
            <div className="absolute right-[14%] top-[29%] size-1.5 rounded-full bg-violet-200 shadow-[0_0_18px_4px_rgba(196,181,253,.3)]" />
            <div className="absolute bottom-[18%] left-[22%] size-1.5 rounded-full bg-amber-200/90 shadow-[0_0_16px_4px_rgba(253,230,138,.25)]" />
            <div className="relative flex size-[258px] items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-[#32204c] via-[#201633] to-[#15121e] shadow-[0_0_100px_rgba(139,92,246,.23)] sm:size-[320px]">
              <div className="absolute inset-3 rounded-full border border-white/[.06]" />
              <div className="absolute inset-8 rounded-full border border-dashed border-white/[.08]" />
              <div className="absolute inset-[58px] rounded-full border border-white/[.07] bg-gradient-to-br from-[#15121c] to-[#251936] shadow-inner sm:inset-[72px]" />
              <div className="relative z-10 flex flex-col items-center">
                <span className="mb-4 flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[.055] text-violet-100 shadow-xl sm:size-[72px]"><Headphones size={32} strokeWidth={1.5} /></span>
                <span className="text-[11px] font-semibold tracking-[.3em] text-white/70">NEPAL</span>
              </div>
              <div className="absolute -right-7 top-[24%] flex size-[62px] items-center justify-center rounded-2xl border border-white/10 bg-[#181421]/90 text-violet-200 shadow-xl backdrop-blur-md sm:-right-9 sm:size-[74px]"><Music2 size={26} /></div>
              <div className="absolute -bottom-4 left-[17%] flex size-[56px] items-center justify-center rounded-2xl border border-white/10 bg-[#181421]/90 text-rose-200 shadow-xl backdrop-blur-md sm:-bottom-6 sm:size-[68px]"><AudioLines size={25} /></div>
              <div className="absolute -left-6 top-[43%] flex size-[52px] items-center justify-center rounded-2xl border border-white/10 bg-[#181421]/90 text-amber-100 shadow-xl backdrop-blur-md sm:-left-9 sm:size-[64px]"><Radio size={23} /></div>
            </div>
            <div className="glass absolute bottom-4 right-0 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex">
              <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300"><Sparkles size={17} /></span>
              <span><span className="block text-xs font-medium text-white">Your next favorite fact</span><span className="mt-1 block text-[10px] text-zinc-500">is one question away</span></span>
            </div>
          </div>
        </section>

        <section id="featured" className="scroll-mt-24 py-14 sm:py-20">
          <div className="mb-7 flex items-end justify-between gap-5">
            <div><div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[.19em] text-violet-300"><Flame size={14} /> A good place to start</div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Featured listening rooms</h2></div>
            <Link href="/quiz" className="hidden items-center gap-2 text-sm text-zinc-400 transition hover:text-white sm:flex">All quizzes <ArrowRight size={15} /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((item) => {
              const Icon = item.icon;
              return <Link key={item.title} href={`/quiz?category=${item.category}`} className={`group relative min-h-[290px] overflow-hidden rounded-[26px] border border-white/[.08] bg-gradient-to-br ${item.art} p-6 transition duration-300 hover:-translate-y-1 hover:border-white/15 sm:p-7`}>
                <div className="noise absolute inset-0 opacity-30" />
                <span className="absolute -right-1 top-7 select-none font-serif text-[170px] leading-none text-white/[.045] transition duration-500 group-hover:rotate-12 group-hover:scale-110">{item.symbol}</span>
                <div className="relative z-10 flex h-full min-h-[238px] flex-col justify-between">
                  <div className="flex items-start justify-between"><span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5 text-[9px] font-semibold tracking-[.16em] text-white/75">{item.badge}</span><Icon className="text-white/60" size={19} /></div>
                  <div><p className="mb-2 text-[10px] font-medium tracking-[.18em] text-white/55">{item.eyebrow}</p><h3 className="text-2xl font-semibold tracking-tight text-white">{item.title}</h3><p className="mt-2 max-w-[290px] text-sm leading-6 text-white/60">{item.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4"><span className="text-[10px] font-medium tracking-[.12em] text-white/45">{item.questions}</span><span className="flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/[.04] transition group-hover:bg-white/15"><ArrowRight size={15} /></span></div>
                  </div>
                </div>
              </Link>;
            })}
          </div>
        </section>

        <section id="categories" className="scroll-mt-24 py-14 sm:py-20">
          <div className="mb-8 flex items-end justify-between">
            <div><p className="mb-2 text-xs font-medium uppercase tracking-[.19em] text-violet-300">Find your sound</p><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">A little bit of everything</h2><p className="mt-2 text-sm text-zinc-500">Pick a lane, or discover something new.</p></div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {homeCategories.map((category, index) => {
              const Icon = iconMap[category.icon as keyof typeof iconMap] ?? Music2;
              return <Link key={category.slug} href={`/quiz?category=${category.slug}`} className={`group relative overflow-hidden rounded-2xl border border-white/[.07] bg-gradient-to-br ${category.color} p-4 transition hover:-translate-y-1 hover:border-white/[.16] sm:p-5`}>
                <div className="absolute inset-0 bg-[#0b0a11]/55 transition group-hover:bg-[#0b0a11]/40" />
                <div className="relative">
                  <span className={`mb-7 flex size-10 items-center justify-center rounded-xl bg-white/[.08] ${categoryStyles[index]} bg-opacity-10 text-white`}><Icon size={19} strokeWidth={1.8} /></span>
                  <h3 className="text-sm font-semibold text-white">{category.name}</h3>
                  <p className="mt-1.5 line-clamp-2 min-h-9 text-[11px] leading-[18px] text-zinc-400">{category.description}</p>
                  <div className="mt-5 flex items-center justify-between text-[10px] text-zinc-500"><span>{category.questionCount} questions</span><ArrowRight size={13} className="transition group-hover:translate-x-1 group-hover:text-white" /></div>
                </div>
              </Link>;
            })}
          </div>
        </section>

        <CommunityPulse />

        <section className="grid gap-5 py-14 lg:grid-cols-[1.35fr_.65fr] sm:py-20">
          <WeeklyChallenge />
          <div className="flex flex-col gap-5">
            <DailyPick />
            <div className="glass flex flex-col justify-between rounded-2xl p-6">
              <div><div className="mb-5 flex size-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200"><Users size={18} /></div><p className="text-xs font-medium uppercase tracking-[.18em] text-violet-300">Better together</p><h3 className="mt-2 text-xl font-semibold tracking-tight">Your people are here.</h3><p className="mt-2 text-xs leading-5 text-zinc-400">Keep your quiz history and climb the community leaderboard one round at a time.</p></div>
              <Link href="/register" className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-white transition hover:text-violet-200">Join the community <ArrowRight size={14} /></Link>
            </div>
          </div>
        </section>
        <section className="mb-14 flex flex-col items-center rounded-2xl border border-white/[.06] bg-white/[.02] px-5 py-7 text-center sm:mb-20 sm:flex-row sm:justify-between sm:text-left sm:px-8">
          <div><div className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[.17em] text-emerald-300 sm:justify-start"><Sparkles size={14} /> Your first round starts here</div><p className="mt-2 text-lg font-medium text-white">How many Nepali music facts can you get right?</p></div>
          <Link href="/quiz" className="mt-5 inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm text-zinc-200 transition hover:bg-white/[.06] sm:mt-0">Play a quick round <ArrowRight size={15} /></Link>
        </section>
      </div>
      <footer className="border-t border-white/[.06]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-zinc-300"><Headphones size={16} className="text-violet-300" /> SurSathi</Link>
          <p>Made with love for the music that brings us together.</p>
          <span>© {new Date().getFullYear()} SurSathi Community</span>
        </div>
      </footer>
    </main>
  );
}
