import Link from "next/link";
import BodyMap from "@/components/BodyMap";
import ExerciseCard from "@/components/ExerciseCard";
import { CURATED_VIDEOS } from "@/data/videos";
import {
  ALL_MUSCLES, MUSCLE_GROUPS, exercises, exercisesForGroup, getExercise, imageUrl, summarize,
} from "@/lib/exercises";

export default function Home() {
  const counts = Object.fromEntries(ALL_MUSCLES.map((m) => [m, exercises.filter((e) => e.primaryMuscles.includes(m)).length]));
  const featured = Object.keys(CURATED_VIDEOS).map(getExercise).filter(Boolean).slice(0, 10).map((e) => summarize(e!));

  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">{exercises.length}+ exercises · free forever</p>
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] sm:text-6xl">
            Train every muscle.<br /><span className="text-accent">Perfect every rep.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Tap a muscle on the body map to see every exercise that targets it — with animated demos, step-by-step
            guided instructions, video tutorials, and a builder that turns them into a workout you can log.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/generator" className="btn-primary px-6 py-3 text-base">⚡ Build my workout</Link>
            <Link href="/exercises" className="btn-ghost px-6 py-3 text-base">Browse library</Link>
          </div>
          <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
            {[["17", "muscles"], ["12", "equipment types"], ["3", "skill levels"]].map(([n, l]) => (
              <div key={l} className="card p-3"><dt className="font-display text-2xl font-bold text-accent">{n}</dt><dd className="text-xs text-muted">{l}</dd></div>
            ))}
          </dl>
        </div>
        <div className="card p-4 sm:p-6">
          <BodyMap counts={counts} />
          <p className="mt-2 text-center text-xs text-muted">Hover to preview · click a muscle to open it</p>
        </div>
      </section>

      <section>
        <h2 className="mb-5 font-display text-3xl font-bold uppercase">Workouts by muscle group</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {MUSCLE_GROUPS.map((g) => {
            const list = exercisesForGroup(g);
            const cover = list.find((e) => CURATED_VIDEOS[e.id]) ?? list[0];
            return (
              <Link key={g.slug} href={`/muscles/${g.slug}`} className="card group relative overflow-hidden">
                <div className="aspect-[3/2] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl(cover.images[1] ?? cover.images[0])} alt="" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="font-display text-2xl font-bold uppercase group-hover:text-accent">{g.name}</h3>
                  <p className="text-xs text-white/70">{list.length} exercises · {g.blurb}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold uppercase">Essential lifts with video</h2>
          <Link href="/exercises" className="text-sm text-accent">See all →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {featured.map((e) => <ExerciseCard key={e.id} e={e} />)}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["🎞️", "Animated demos", "Every exercise loops between start and finish positions, with slow tempo for learning and a side-by-side view."],
          ["🧭", "Guided steps", "Follow instructions one step at a time with auto-advance and optional read-aloud so you can keep your eyes on form."],
          ["📈", "Build, train, log", "Generate a workout from your equipment and target muscles, run it with set tracking and rest timers, and review your history."],
        ].map(([i, t, d]) => (
          <div key={t} className="card p-6">
            <div className="mb-3 text-3xl">{i}</div>
            <h3 className="mb-1 font-semibold">{t}</h3>
            <p className="text-sm text-muted">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
