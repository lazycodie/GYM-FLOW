import { PageHero } from "@/components/volta";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import Link from "next/link";
import ExerciseCard from "@/components/ExerciseCard";
import Icon from "@/components/Icon";
import { WorkoutCard } from "@/app/programs/Library";
import { EFFORT_SCALE, FUNDAMENTALS, GLOSSARY, LEVELS_GUIDE } from "@/lib/handbook";
import { getExercise, summarize } from "@/lib/exercises";
import { allPrograms } from "@/lib/programData";
import { toCard } from "@/lib/cards";

export const metadata = { title: "Training handbook", description: "How to train at beginner, intermediate and advanced level: weekly plans, sets and reps, progression and form." };


export default function Handbook() {
  const programs = allPrograms();
  return (
    <div>
      <PageHero kicker="The GymFlow handbook" title={["Train smarter", "at every level"]} stats={[{ k: "3", v: "levels" }, { k: String(GLOSSARY.length), v: "terms" }]}
        sub="Pick your level to see how often to train, how many sets and reps to do, how to progress, and the moves worth mastering. Each level links straight to ready-made workouts.">
        <nav className="grid gap-2 sm:grid-cols-3" aria-label="Choose your level">
          {LEVELS_GUIDE.map((l, i) => (
            <a key={l.key} href={`#${l.key}`} className={`rounded-[1.25rem] p-4 transition hover:-translate-y-0.5 ${i === 1 ? "bg-fg text-white" : "bg-white text-fg"}`}>
              <span className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] opacity-60">0{i + 1}{i === 1 && <span className="rounded-full bg-accent px-2 py-0.5 text-white opacity-100">Most popular</span>}</span>
              <div className="mt-3 font-display text-2xl leading-none">{l.title}</div>
              <div className="mt-1 text-xs opacity-60">{l.experience.split("(")[1]?.replace(")", "") ?? l.experience}</div>
            </a>
          ))}
        </nav>
      </PageHero>

      {/* Fundamentals */}
      <section className="mb-14">
        <SectionTitle kicker="For everyone" title="The fundamentals" />
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNDAMENTALS.map((f) => (
            <StaggerItem key={f.title} className="card p-5">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent"><Icon name={f.icon} className="h-5 w-5" /></span>
                <h3 className="font-display text-xl font-semibold ">{f.title}</h3>
              </div>
              <ul className="space-y-2 text-sm text-muted">
                {f.points.map((p) => <li key={p} className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span>{p}</span></li>)}
              </ul>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Effort */}
      <section className="mb-14">
        <SectionTitle kicker="How hard?" title="The effort scale" sub="Most working sets should end with 1–3 reps still in the tank." />
        <div className="card overflow-hidden">
          {EFFORT_SCALE.map((r, i) => (
            <div key={r.rpe} className="grid grid-cols-[4rem_4rem_1fr] items-center gap-3 border-b border-line px-4 py-3 text-sm last:border-0 sm:grid-cols-[6rem_6rem_1fr]">
              <span className="font-display text-lg font-semibold">{r.rir} <span className="text-xs font-normal text-muted">RIR</span></span>
              <span className="font-display text-lg font-semibold">{r.rpe} <span className="text-xs font-normal text-muted">RPE</span></span>
              <span className="flex items-center gap-3">
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-panel-2"><span className="block h-full rounded-full bg-gradient-to-r from-accent to-hot" style={{ width: `${40 + i * 15}%` }} /></span>
                <span className="w-1/2 text-muted">{r.feel}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Levels */}
      {LEVELS_GUIDE.map((l, i) => {
        const moves = l.moves.map(getExercise).filter(Boolean).map((e) => summarize(e!));
        const workouts = programs.filter((p) => p.difficulty === l.difficulty && p.type === "strength")
          .sort((a, b) => Number(b.focus === l.focusQuery) - Number(a.focus === l.focusQuery) || Number(!!b.featured) - Number(!!a.featured)).slice(0, 3);
        return (
          <section key={l.key} id={l.key} className="mb-16 scroll-mt-20">
            <Reveal className={`mb-6 rounded-[1.75rem] p-6 sm:p-10 ${i === 1 ? "bg-fg text-white" : "card"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <LevelBars n={l.difficulty} />
                <span className="text-[11px] uppercase tracking-[0.18em] opacity-60">0{i + 1} · {l.experience}</span>
              </div>
              <h2 className="mt-4 font-display text-5xl leading-[0.95] tracking-[-0.045em] sm:text-7xl">{l.title}, <span className="opacity-45">{l.tagline.replace(/\.$/, "").toLowerCase()}</span></h2>
              <p className="mt-4 max-w-3xl opacity-70">{l.goal}</p>
            </Reveal>

            <Reveal className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
              <div className="card p-5">
                <h3 className="mb-3 font-display text-xl font-semibold ">Your week</h3>
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {l.week.map((d) => {
                    const rest = /rest/i.test(d.session) && !/\//.test(d.session);
                    return (
                      <div key={d.day} className={`flex min-h-28 flex-col rounded-xl p-2 ${rest ? "bg-panel-2/50 text-muted" : /full|upper|lower|push|pull|legs/i.test(d.session) ? "bg-fg text-white" : "bg-panel-2"}`}>
                        <span className="text-[11px] font-bold uppercase">{d.day}</span>
                        <span className="mt-auto text-[11px] leading-tight">{d.session}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="card grid grid-cols-2 gap-2 p-5">
                {l.dose.map((d) => (
                  <div key={d.label} className="rounded-xl bg-panel-2 p-3">
                    <div className="text-[11px] uppercase tracking-wider text-muted">{d.label}</div>
                    <div className="mt-1 font-display text-lg font-semibold leading-tight text-accent">{d.value}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="card p-5">
                <h3 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold "><Icon name="trophy" className="h-5 w-5 text-accent" /> How to progress</h3>
                <ol className="space-y-2 text-sm text-muted">
                  {l.progress.map((p, k) => <li key={p} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink">{k + 1}</span><span>{p}</span></li>)}
                </ol>
              </div>
              <div className="card p-5">
                <h3 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold "><Icon name="alert" className="h-5 w-5 text-hot" /> Avoid these mistakes</h3>
                <ul className="space-y-2 text-sm text-muted">
                  {l.mistakes.map((m) => <li key={m} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-hot" /><span>{m}</span></li>)}
                </ul>
              </div>
            </Reveal>

            <h3 className="mb-3 mt-8 font-display text-2xl font-semibold ">Moves to master</h3>
            <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-4" gap={0.05}>
              {moves.map((e) => <StaggerItem key={e.id}><ExerciseCard e={e} /></StaggerItem>)}
            </Stagger>

            <div className="mb-3 mt-8 flex items-end justify-between">
              <h3 className="font-display text-2xl font-semibold ">Workouts for this level</h3>
              <Link href="/programs" className="text-sm font-semibold text-accent hover:underline">All workouts →</Link>
            </div>
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workouts.map((p) => <StaggerItem key={p.slug}><WorkoutCard p={toCard(p)} /></StaggerItem>)}
            </Stagger>
          </section>
        );
      })}

      <section className="mb-8">
        <SectionTitle kicker="Speak gym" title="Glossary" />
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GLOSSARY.map(([t, d]) => (
            <div key={t} className="card p-4">
              <dt className="font-display text-lg font-semibold text-accent">{t}</dt>
              <dd className="mt-1 text-sm text-muted">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="text-center text-xs text-muted">General guidance, not medical advice. Adjust to your body, and ask a qualified coach or clinician if you are unsure.</p>
    </div>
  );
}

function LevelBars({ n }: { n: number }) {
  return (
    <span className="inline-flex items-end gap-0.5" aria-label={`Level ${n} of 3`}>
      {[1, 2, 3].map((i) => <span key={i} style={{ height: 6 + i * 4 }} className={`w-2 rounded-sm ${i <= n ? "bg-accent" : "bg-line"}`} />)}
    </span>
  );
}

function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-muted">{kicker}</p>
      <h2 className="font-display text-4xl tracking-[-0.045em] sm:text-5xl">{title.split(" ").slice(0, -1).join(" ")} <span className="text-muted/80">{title.split(" ").slice(-1)}</span></h2>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}
