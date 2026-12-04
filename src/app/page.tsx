import Link from "next/link";
import Anatomy from "@/components/Anatomy";
import ExerciseCard from "@/components/ExerciseCard";
import HomeBodyMap from "@/components/HomeBodyMap";
import EquipmentIcon from "@/components/EquipmentIcon";
import { CURATED_VIDEOS } from "@/data/videos";
import { allPrograms } from "@/lib/programData";
import { LEVELS_GUIDE } from "@/lib/handbook";
import { ALL_MUSCLES, MUSCLE_GROUPS, exercises, exercisesForGroup, getExercise, summarize } from "@/lib/exercises";

export default function Home() {
  const counts = Object.fromEntries(ALL_MUSCLES.map((m) => [m, exercises.filter((e) => e.primaryMuscles.includes(m)).length]));
  const illustrated = exercises.filter((e) => e.illus || e.art).length;
  const featured = Object.keys(CURATED_VIDEOS).map(getExercise).filter((e) => e?.art || e?.illus).slice(0, 10).map((e) => summarize(e!));
  const programs = allPrograms().slice(0, 3);

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">{exercises.length} exercises · {illustrated} illustrated · free</p>
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] sm:text-6xl">
            Tap a muscle.<br /><span className="text-accent">See how to train it.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Your training handbook: illustrated how-tos for every exercise, ready-made workouts for every level, and a timer to log your sets.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/generator" className="btn-primary px-6 py-3 text-base">Build my workout</Link>
            <Link href="/programs" className="btn-ghost px-6 py-3 text-base">Browse workouts</Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {["body only", "dumbbell", "barbell", "kettlebells", "cable", "machine", "bands"].map((x) => (
              <span key={x} className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-panel"><EquipmentIcon name={x} className="h-8 w-8" /></span>
            ))}
          </div>
        </div>
        <div className="card p-4 sm:p-6">
          <HomeBodyMap counts={counts} />
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Start here</p>
            <h2 className="font-display text-3xl font-bold uppercase">Train at your level</h2>
          </div>
          <Link href="/handbook" className="shrink-0 text-sm font-semibold text-accent hover:underline">Open the handbook →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS_GUIDE.map((l) => (
            <Link key={l.key} href={`/handbook#${l.key}`} className="card group p-5 transition hover:-translate-y-0.5 hover:border-accent/60">
              <span className="inline-flex items-end gap-0.5">
                {[1, 2, 3].map((i) => <span key={i} style={{ height: 6 + i * 4 }} className={`w-2 rounded-sm ${i <= l.difficulty ? "bg-accent" : "bg-line"}`} />)}
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase group-hover:text-accent">{l.title}</h3>
              <p className="text-sm font-semibold">{l.tagline}</p>
              <p className="mt-2 text-sm text-muted">{l.experience}</p>
              <p className="mt-3 text-xs text-muted">{l.dose.map((d) => d.value).slice(1, 3).join(" · ")}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-5 font-display text-3xl font-bold uppercase">Focus area</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {MUSCLE_GROUPS.map((g) => (
            <Link key={g.slug} href={`/muscles/${g.slug}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:border-hot/60">
              <div className="aspect-square bg-gradient-to-b from-panel-2 to-bg p-2 transition duration-300 group-hover:scale-[1.04]">
                <Anatomy primary={g.muscles} focus={g.muscles} label={g.name} />
              </div>
              <div className="flex items-baseline justify-between px-4 pb-4">
                <h3 className="font-display text-2xl font-bold uppercase group-hover:text-hot">{g.name}</h3>
                <span className="text-xs text-muted">{exercisesForGroup(g).length}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold uppercase">Visual workouts</h2>
          <Link href="/programs" className="text-sm text-accent">All workouts →</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {programs.map((p) => (
            <Link key={p.slug} href={`/programs/${p.slug}`} className="group overflow-hidden rounded-3xl bg-white text-neutral-900 transition hover:-translate-y-1">
              <h3 className="px-5 pt-5 text-center font-display text-4xl font-bold uppercase leading-none">{p.name}</h3>
              <div className="grid grid-cols-3 gap-2 p-4">
                {p.items.slice(0, 6).map((i) => (
                  <figure key={i.id} className="text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.frames[0]} alt={i.name} loading="lazy" className={`aspect-square w-full ${i.line ? "object-contain" : "rounded-lg object-cover grayscale contrast-125"}`} />
                    <figcaption className="mt-0.5 text-[10px] leading-tight text-neutral-600"><b className="text-neutral-900">{i.reps}</b> {i.name}</figcaption>
                  </figure>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold uppercase">Essential lifts</h2>
          <Link href="/exercises" className="text-sm text-accent">Full library →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {featured.map((e) => <ExerciseCard key={e.id} e={e} />)}
        </div>
      </section>
    </div>
  );
}
