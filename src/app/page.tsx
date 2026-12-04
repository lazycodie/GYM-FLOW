import Link from "next/link";
import Anatomy from "@/components/Anatomy";
import ExerciseCard from "@/components/ExerciseCard";
import HomeBodyMap from "@/components/HomeBodyMap";
import EquipmentIcon from "@/components/EquipmentIcon";
import { CURATED_VIDEOS } from "@/data/videos";
import { allPrograms } from "@/lib/programData";
import { LEVELS_GUIDE } from "@/lib/handbook";
import { toCard } from "@/lib/cards";
import { CountUp, Float, LineReveal, Marquee, Reveal, Stagger, StaggerItem, MotionDiv } from "@/components/motion";
import { WorkoutCard } from "@/app/programs/Library";
import { artUrl } from "@/lib/meta";
import { ALL_MUSCLES, MUSCLE_GROUPS, exercises, exercisesForGroup, getExercise, summarize } from "@/lib/exercises";

export default function Home() {
  const counts = Object.fromEntries(ALL_MUSCLES.map((m) => [m, exercises.filter((e) => e.primaryMuscles.includes(m)).length]));
  const featured = Object.keys(CURATED_VIDEOS).map(getExercise).filter((e) => e?.art || e?.illus).slice(0, 10).map((e) => summarize(e!));
  const allP = allPrograms();
  const programs = allP;
  const picks = allP.slice(0, 3);

  return (
    <div className="space-y-16">
      <section className="relative -mx-4 overflow-hidden rounded-none border-y border-line bg-[radial-gradient(60%_80%_at_78%_45%,rgba(255,45,22,.28),transparent_70%),linear-gradient(180deg,#0d0e10,#08090a)] text-white sm:mx-0 sm:rounded-[2rem] sm:border">
        <div className="grid min-h-[34rem] items-center lg:grid-cols-[1.05fr_1fr]">
          <div className="relative z-10 px-6 py-12 sm:px-12">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white/80"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /><CountUp to={exercises.length} /> exercises · <CountUp to={programs.length} /> workouts · free</p>
            <h1 className="font-display text-5xl leading-[0.92] sm:text-6xl xl:text-7xl">
              <LineReveal lines={["Train with", "a plan.", <span key="g" className="text-accent">Not guesswork.</span>]} />
            </h1>
            <Reveal delay={0.35} y={16}>
            <p className="mt-6 max-w-md text-lg text-white/80">
              Illustrated how-tos for every exercise, ready-made workouts for every level, and a handbook that explains the why.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/programs" className="group inline-flex items-center gap-3 rounded-full bg-accent py-1.5 pl-6 pr-1.5 font-semibold text-white shadow-[0_10px_40px_-8px_rgba(255,45,22,.7)] transition hover:brightness-110">
                Find a workout <span className="grid h-9 w-9 place-items-center rounded-full bg-black/25 text-white transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <Link href="/handbook" className="rounded-full border border-white/40 px-6 py-3 font-medium text-white transition hover:bg-white/10">Read the handbook</Link>
            </div>
            </Reveal>
            <Stagger className="mt-10 flex gap-2" delay={0.6} gap={0.06}>
              {["body only", "dumbbell", "barbell", "kettlebells", "bands"].map((x) => (
                <StaggerItem key={x} y={10}><span className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10 backdrop-blur transition hover:bg-white/25"><EquipmentIcon name={x} className="h-6 w-6" /></span></StaggerItem>
              ))}
            </Stagger>
          </div>
          <MotionDiv className="relative mx-auto aspect-square w-full max-w-[34rem] self-end"
            initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}>
            <div aria-hidden className="absolute inset-[6%] animate-[spin_14s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,#ff2d16_80deg,transparent_160deg,transparent_360deg)] opacity-80 blur-[2px]" />
            <div aria-hidden className="absolute inset-[6%] rounded-full border border-white/10" />
            <Float amount={8} duration={7} className="absolute inset-[8%] overflow-hidden rounded-full bg-[#d8f2fd] shadow-[0_0_80px_-10px_rgba(255,45,22,.55)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artUrl("crescent-lunge-main.webp")} alt="Athlete in a crescent lunge reaching overhead" fetchPriority="high"
              className="h-full w-full scale-[1.08] object-contain" />
            </Float>
            {[
              { x: 44, y: 9, label: "Every exercise illustrated", side: "r" },
              { x: 47, y: 52, label: `${programs.length} ready-made workouts`, side: "r" },
              { x: 26, y: 76, label: "Step-by-step picture guides", side: "l" },
            ].map((h, i) => (
              <MotionDiv key={h.label} className="absolute hidden sm:block" style={{ left: `${h.x}%`, top: `${h.y}%` }}
                initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.9 + i * 0.25 }}>
                <span className="hotspot relative block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-4 ring-black/60" />
                <span className={`absolute top-0 -translate-y-1/2 whitespace-nowrap rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur ${h.side === "r" ? "left-5" : "right-5"}`}>{h.label}</span>
              </MotionDiv>
            ))}
          </MotionDiv>
        </div>
      </section>

      <Marquee className="-mx-4 -mt-8 py-2 sm:mx-0" items={["Squat", "Deadlift", "Bench press", "Pull-up", "Overhead press", "Hip thrust", "Row", "Lunge", "Push-up", "Plank"]} />

      <section className="grid items-center gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="text-sm font-medium text-accent">Muscle map</p>
          <h2 className="mt-1 font-display text-4xl font-semibold leading-tight sm:text-5xl">Tap a muscle.<br />See how to train it.</h2>
          <p className="mt-4 max-w-md text-muted">Pick any muscle on the body to see the exercises that work it, with animations, muscle close-ups and step-by-step pictures.</p>
          <Link href="/exercises" className="btn-primary mt-6">Browse all exercises</Link>
        </div>
        <div className="card p-4 sm:p-6">
          <HomeBodyMap counts={counts} />
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Start here</p>
            <h2 className="font-display text-3xl font-semibold ">Train at your level</h2>
          </div>
          <Link href="/handbook" className="shrink-0 text-sm font-semibold text-accent hover:underline">Open the handbook →</Link>
        </div>
        <Stagger className="grid gap-3 sm:grid-cols-3">
          {LEVELS_GUIDE.map((l) => (
            <StaggerItem key={l.key}><Link href={`/handbook#${l.key}`} className="card group block h-full p-5 transition hover:-translate-y-0.5 hover:border-accent/60">
              <span className="inline-flex items-end gap-0.5">
                {[1, 2, 3].map((i) => <span key={i} style={{ height: 6 + i * 4 }} className={`w-2 rounded-sm ${i <= l.difficulty ? "bg-accent" : "bg-line"}`} />)}
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold group-hover:text-accent">{l.title}</h3>
              <p className="text-sm font-semibold">{l.tagline}</p>
              <p className="mt-2 text-sm text-muted">{l.experience}</p>
              <p className="mt-3 text-xs text-muted">{l.dose.map((d) => d.value).slice(1, 3).join(" · ")}</p>
            </Link></StaggerItem>
          ))}
        </Stagger>
      </section>

      <section>
        <h2 className="mb-5 font-display text-3xl font-semibold ">Focus area</h2>
        <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" gap={0.05}>
          {MUSCLE_GROUPS.map((g) => (
            <StaggerItem key={g.slug}><Link href={`/muscles/${g.slug}`} className="card group block overflow-hidden transition hover:-translate-y-0.5 hover:border-hot/60">
              <div className="aspect-square bg-gradient-to-b from-panel-2 to-bg p-2 transition duration-300 group-hover:scale-[1.04]">
                <Anatomy primary={g.muscles} focus={g.muscles} label={g.name} />
              </div>
              <div className="flex items-baseline justify-between px-4 pb-4">
                <h3 className="font-display text-2xl font-semibold group-hover:text-hot">{g.name}</h3>
                <span className="text-xs text-muted">{exercisesForGroup(g).length}</span>
              </div>
            </Link></StaggerItem>
          ))}
        </Stagger>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold ">Visual workouts</h2>
          <Link href="/programs" className="text-sm text-accent">All workouts →</Link>
        </div>
        <Stagger className="grid gap-5 md:grid-cols-3">
          {picks.map((p) => <StaggerItem key={p.slug}><WorkoutCard p={toCard(p)} /></StaggerItem>)}
        </Stagger>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold ">Essential lifts</h2>
          <Link href="/exercises" className="text-sm text-accent">Full library →</Link>
        </div>
        <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" gap={0.04}>
          {featured.map((e) => <StaggerItem key={e.id}><ExerciseCard e={e} /></StaggerItem>)}
        </Stagger>
      </section>
    </div>
  );
}
