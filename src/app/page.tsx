import Link from "next/link";
import Anatomy from "@/components/Anatomy";
import ExerciseCard from "@/components/ExerciseCard";
import HomeBodyMap from "@/components/HomeBodyMap";
import HeroStack from "@/components/HeroStack";
import WeekPlanner, { type PlannerLevel } from "@/components/WeekPlanner";
import { CURATED_VIDEOS } from "@/data/videos";
import { allPrograms, type ResolvedProgram } from "@/lib/programData";
import { LEVELS_GUIDE } from "@/lib/handbook";
import { FOCUSES } from "@/lib/library";
import { toCard } from "@/lib/cards";
import { CountUp, LineReveal, Reveal, Stagger, StaggerItem, MotionDiv } from "@/components/motion";
import { FocusFinder, Kicker, PlanCards, Showcase, TourRow, TwoTone, type FocusRow, type PlanCard } from "@/components/volta";
import { WorkoutCard } from "@/app/programs/Library";
import { artUrl } from "@/lib/meta";
import { ALL_MUSCLES, MUSCLE_GROUPS, exercises, exercisesForGroup, frames, getExercise, summarize } from "@/lib/exercises";

const pickWorkout = (ps: ResolvedProgram[], f: (p: ResolvedProgram) => boolean) => {
  const p = ps.filter(f).sort((a, b) => Number(!!b.featured) - Number(!!a.featured))[0];
  return p ? { slug: p.slug, name: p.name } : undefined;
};

export default function Home() {
  const counts = Object.fromEntries(ALL_MUSCLES.map((m) => [m, exercises.filter((e) => e.primaryMuscles.includes(m)).length]));
  const withArt = exercises.filter((e) => e.art?.length);
  const featured = Object.keys(CURATED_VIDEOS).map(getExercise).filter((e) => e?.art || e?.illus).slice(0, 10).map((e) => summarize(e!));
  const programs = allPrograms();
  const picks = programs.filter((p) => p.featured).slice(0, 3);

  const hero = ["Pushups", "Barbell_Full_Squat", "Barbell_Deadlift"].map(getExercise).filter((e) => e?.art?.length).map((e) => ({
    href: `/exercises/${e!.id}`, src: frames(e!)[0], name: e!.name, tag: e!.primaryMuscles[0] ?? e!.category,
  }));
  const thumb = withArt.find((e) => e.id === "Pullups") ?? withArt[0];

  const showcase = ["Barbell_Bench_Press_-_Medium_Grip", "Pullups", "Side_Lateral_Raise", "Hammer_Curls", "Butt_Lift_Bridge", "Wide-Grip_Lat_Pulldown", "Front_Barbell_Squat", "Dips_-_Triceps_Version"]
    .map(getExercise).filter((e) => e?.art?.length)
    .map((e) => ({ id: e!.id, name: e!.name, src: frames(e!)[0], muscle: e!.primaryMuscles[0] ?? "", level: e!.level }));

  const planner: PlannerLevel[] = LEVELS_GUIDE.map((l) => {
    const mine = programs.filter((p) => p.difficulty === l.difficulty);
    return {
      key: l.key, title: l.title,
      days: l.week.map((d) => {
        const s = d.session.toLowerCase();
        const focus = /upper|push|pull/.test(s) ? "upper-body" : /lower|legs/.test(s) ? "lower-body" : /full/.test(s) ? "full-body" : /hiit|conditioning|cardio/.test(s) ? "hiit" : /mobility|yoga|stretch/.test(s) ? "mobility" : null;
        const w = focus ? mine.find((p) => p.focus === focus) ?? programs.find((p) => p.focus === focus) : undefined;
        return { day: d.day, session: d.session, workout: w && { slug: w.slug, name: w.name, minutes: w.minutes, moves: w.items.length } };
      }),
    };
  });

  const plans: PlanCard[] = LEVELS_GUIDE.map((l) => ({
    key: l.key, title: l.title, tagline: l.tagline,
    perWeek: String(l.week.filter((d) => /full|upper|lower|push|pull|legs|strength|hiit|conditioning/i.test(d.session)).length),
    dose: l.dose.map((d) => `${d.label}: ${d.value}`),
    gym: pickWorkout(programs, (p) => p.difficulty === l.difficulty && p.kit === "gym") ?? pickWorkout(programs, (p) => p.difficulty === l.difficulty),
    home: pickWorkout(programs, (p) => p.difficulty === l.difficulty && p.kit === "none"),
  }));

  const focusRows: FocusRow[] = FOCUSES.slice(0, 9).map((f) => {
    const list = programs.filter((p) => p.focus === f.key);
    return {
      key: f.key, label: f.label, blurb: f.blurb, count: list.length, muscles: [...f.muscles],
      minutes: Math.round(list.reduce((a, p) => a + p.minutes, 0) / Math.max(1, list.length)),
      top: pickWorkout(list, () => true),
    };
  });
  const focusArt = Object.fromEntries(focusRows.map((r) => [r.key,
    <div key={r.key} className="h-full rounded-2xl bg-white/95 p-2"><Anatomy primary={r.muscles} tone="light" label={`${r.label} muscles`} /></div>]));

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* HERO */}
      <section className="relative -mx-4 -mt-4 overflow-hidden bg-[radial-gradient(55%_70%_at_50%_55%,#5b74ff_0%,transparent_70%),linear-gradient(170deg,#2445ff_0%,#1530d0_55%,#0b1d9e_100%)] text-white sm:mx-0 sm:mt-0 sm:rounded-[2rem]">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="relative px-5 pt-8 sm:px-10">
          <h1 className="text-center font-display text-[19vw] uppercase leading-[0.8] tracking-[-0.065em] lg:text-[12.5rem]">
            <LineReveal lines={["Train smarter"]} />
          </h1>
          <div className="mt-4 grid grid-cols-3 text-[10px] uppercase tracking-[0.18em] text-white/70 sm:text-[11px]">
            <span>Free<br /><b className="font-medium text-white">forever</b></span>
            <span className="text-center"><CountUp to={exercises.length} />+ exercises<br /><b className="font-medium text-white">all illustrated</b></span>
            <span className="text-right">{programs.length} workouts<br /><b className="font-medium text-white">every level</b></span>
          </div>
        </div>
        <div className="relative -mt-2 pb-48 pt-8 sm:-mt-24 sm:pb-48 sm:pt-0 lg:pb-52">
          <HeroStack cards={hero} />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8">
          <MotionDiv initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }}
            className="font-display text-2xl leading-[1.05] tracking-[-0.04em] sm:text-4xl">
            The handbook built for<br /><i className="font-medium">real progress</i>
            <div className="mt-4 flex gap-2 font-sans text-sm tracking-normal">
              <Link href="/programs" className="rounded-full bg-white px-5 py-2.5 font-medium text-fg transition hover:bg-fg hover:text-white">Find a workout</Link>
              <Link href="/handbook" className="hidden rounded-full border border-white/40 px-5 py-2.5 font-medium transition hover:bg-white/10 sm:inline-flex">Read the handbook</Link>
            </div>
          </MotionDiv>
          <MotionDiv initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.8 }}
            className="hidden w-64 items-stretch gap-3 rounded-[1.5rem] bg-white/10 p-3 ring-1 ring-white/25 backdrop-blur-md md:flex">
            <div className="flex flex-1 flex-col justify-between p-1">
              <span className="font-display text-4xl tracking-[-0.05em]"><CountUp to={programs.length} />+</span>
              <span className="text-[11px] leading-tight text-white/75">Ready-made workouts for beginner, intermediate and advanced</span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {thumb && <img src={frames(thumb)[0]} alt="" className="h-28 w-24 rounded-xl bg-[#d8f2fd] object-contain" />}
          </MotionDiv>
        </div>
      </section>

      {/* STATEMENT + 01/02/03 */}
      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.6fr]">
        <Reveal className="relative overflow-hidden rounded-[1.75rem] bg-[#d8f2fd]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={artUrl("crescent-lunge-main.webp")} alt="Athlete in a crescent lunge" className="h-full max-h-[30rem] w-full object-contain" loading="lazy" />
          <span className="absolute bottom-4 left-4 rounded-2xl bg-fg/85 px-4 py-3 text-xs text-white backdrop-blur">
            <b className="block font-display text-base font-medium">Built for every level</b>from first session to advanced blocks
          </span>
        </Reveal>
        <div className="flex flex-col justify-between gap-8">
          <Reveal>
            <Kicker>About GymFlow</Kicker>
            <p className="font-display text-3xl leading-[1.08] tracking-[-0.04em] sm:text-5xl">
              A training handbook where every exercise is illustrated, every rep <span className="text-muted/80">is explained, and every workout comes with a plan.</span>
            </p>
          </Reveal>
          <Stagger className="divide-y divide-line border-t border-line">
            {[
              ["Illustrated, not guessed", "Colour animations, muscle close-ups, step-by-step pictures and video for the big lifts."],
              ["Progress you can see", "Log every session, beat last week's numbers and watch your training history grow."],
              ["Open whenever you are", "Free, no account. Use the timer at home or in the gym, or print the workout card."],
            ].map(([t, d], i) => (
              <StaggerItem key={t} className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-1 py-5 sm:grid-cols-[4rem_1fr_1.4fr]">
                <span className="font-display text-2xl text-muted">0{i + 1}</span>
                <b className="font-display text-xl font-medium">{t}</b>
                <span className="col-start-2 text-sm text-muted sm:col-start-auto">{d}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* STATS ROW */}
      <Stagger className="grid gap-4 md:grid-cols-[0.8fr_1.6fr]">
        <StaggerItem className="relative overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,#1f3ff0,#0b1d9e)] p-6 text-white [clip-path:polygon(0_0,62%_0,70%_14%,100%_14%,100%_100%,0_100%)]">
          <Kicker light>Coverage</Kicker>
          <div className="mt-10 font-display text-7xl tracking-[-0.06em]">100%</div>
          <p className="mt-2 max-w-[14rem] text-xs text-white/75">of exercises come with pictures, animation or video, plus the muscles worked.</p>
        </StaggerItem>
        <StaggerItem className="card grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
          <span className="font-display text-6xl tracking-[-0.06em]">#01</span>
          <div>
            <TwoTone as="h3" a="Results you can" b="actually measure" className="text-3xl" />
            <p className="mt-3 text-sm text-muted">Workouts built on proven programming, <span className="text-fg">tracked in your log</span> and explained in the handbook.</p>
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5">
              {[[exercises.length, "exercises"], [programs.length, "workouts"], [ALL_MUSCLES.length, "muscles mapped"]].map(([n, l]) => (
                <div key={l}><b className="font-display text-3xl font-medium tracking-[-0.05em]"><CountUp to={n as number} /></b><span className="block text-xs text-muted">{l}</span></div>
              ))}
            </div>
          </div>
        </StaggerItem>
      </Stagger>

      {/* SHOWCASE CAROUSEL */}
      <div>
        <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
          <div className="w-44 rounded-[1.5rem] bg-[linear-gradient(160deg,#1f3ff0,#0b1d9e)] p-4 text-white">
            <b className="font-display text-4xl font-medium tracking-[-0.05em]">{withArt.length}+</b>
            <p className="mt-1 text-[11px] text-white/75">colour animated exercise guides</p>
          </div>
          <p className="card max-w-sm p-5 text-sm text-muted sm:justify-self-end">Every move has a full guide: <span className="text-fg">animation, muscles worked, step-by-step pictures</span> and coaching cues. Swipe to preview.</p>
        </div>
        <Showcase items={showcase} />
      </div>

      {/* MUSCLE MAP */}
      <section className="grid items-center gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <Kicker>Muscle map</Kicker>
          <TwoTone a="Tap a muscle," b="see how to train it" className="text-5xl sm:text-6xl" />
          <p className="mt-4 max-w-sm text-muted">Pick any muscle on the body to see the exercises that work it, with animations, muscle close-ups and step-by-step pictures.</p>
          <Link href="/exercises" className="btn-primary mt-6">Browse all exercises</Link>
        </Reveal>
        <Reveal className="card p-4 sm:p-6"><HomeBodyMap counts={counts} /></Reveal>
      </section>

      <TourRow title={["Take a tour", "of every muscle"]} text="Eight focus areas, each with its own exercise library, filters and workouts." cta={{ href: "/exercises", label: "All exercises" }}>
        {MUSCLE_GROUPS.map((g) => (
          <Link key={g.slug} href={`/muscles/${g.slug}`} className="group relative w-56 shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-[linear-gradient(170deg,#1f3ff0,#0b1d9e)] sm:w-64">
            <div className="m-2 aspect-[4/5] rounded-[1.1rem] bg-white/95 p-2 transition duration-500 group-hover:scale-[1.03]">
              <Anatomy primary={g.muscles} focus={g.muscles} tone="light" label={g.name} />
            </div>
            <div className="px-4 pb-4 text-white">
              <b className="font-display text-xl font-medium">{g.name}</b>
              <span className="block text-xs text-white/70">{exercisesForGroup(g).length} exercises</span>
            </div>
          </Link>
        ))}
      </TourRow>

      {/* SCHEDULE */}
      <section>
        <div className="mb-8 grid gap-4 lg:grid-cols-[2fr_1fr] lg:items-end">
          <div>
            <Kicker>Weekly plan</Kicker>
            <TwoTone a="Find your day," b="then own it" className="text-5xl sm:text-6xl xl:text-7xl" />
          </div>
          <p className="max-w-sm text-sm text-muted lg:justify-self-end">A week of training for every level, from three full-body days to a five-day split. Pick a day and open its workout.</p>
        </div>
        <WeekPlanner levels={planner} />
      </section>

      {/* PLANS */}
      <section>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Kicker>Levels</Kicker>
            <TwoTone a="Pick a level," b="start today" className="text-5xl sm:text-7xl" />
          </div>
          <Link href="/handbook" className="text-sm font-medium underline-offset-4 hover:underline">Compare in the handbook →</Link>
        </div>
        <PlanCards plans={plans} />
      </section>

      {/* FOCUS FINDER */}
      <section>
        <div className="mb-8 grid gap-4 lg:grid-cols-[2fr_1fr] lg:items-end">
          <div>
            <Kicker>Workout library</Kicker>
            <TwoTone a="Choose" b="your focus" className="text-5xl sm:text-7xl" />
          </div>
          <p className="max-w-sm text-sm text-muted lg:justify-self-end">{programs.length} workouts sorted by body part, equipment, difficulty and time. Hover a focus to preview it.</p>
        </div>
        <FocusFinder rows={focusRows} art={focusArt} />
      </section>

      {/* WORKOUTS */}
      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <TwoTone a="Visual" b="workouts" className="text-4xl sm:text-5xl" />
          <Link href="/programs" className="text-sm font-medium underline-offset-4 hover:underline">All workouts →</Link>
        </div>
        <Stagger className="grid gap-5 md:grid-cols-3">
          {picks.map((p) => <StaggerItem key={p.slug}><WorkoutCard p={toCard(p)} /></StaggerItem>)}
        </Stagger>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <TwoTone a="Essential" b="lifts" className="text-4xl sm:text-5xl" />
          <Link href="/exercises" className="text-sm font-medium underline-offset-4 hover:underline">Full library →</Link>
        </div>
        <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" gap={0.04}>
          {featured.map((e) => <StaggerItem key={e.id}><ExerciseCard e={e} /></StaggerItem>)}
        </Stagger>
      </section>
    </div>
  );
}
