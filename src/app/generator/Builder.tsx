"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ExerciseSummary } from "@/lib/meta";
import { EQUIPMENT, LEVELS, MUSCLE_GROUPS } from "@/lib/meta";
import { GOALS, generate, swap, type Goal } from "@/lib/plan";
import { useActiveWorkout, useDraft, useStored } from "@/lib/storage";
import Anatomy, { REGION_TO_MUSCLES } from "@/components/Anatomy";
import Icon from "@/components/Icon";
import EquipmentIcon, { EQUIPMENT_LABEL } from "@/components/EquipmentIcon";

const PRESETS: { label: string; icon: string; equip: string[] }[] = [
  { label: "No equipment", icon: "body only", equip: ["body only"] },
  { label: "Dumbbells", icon: "dumbbell", equip: ["body only", "dumbbell"] },
  { label: "Home gym", icon: "kettlebells", equip: ["body only", "dumbbell", "kettlebells", "bands"] },
  { label: "Full gym", icon: "machine", equip: [] },
];

const GOAL_ICON: Record<Goal, string> = { strength: "dumbbell", muscle: "muscle", endurance: "flame", mobility: "lotus" };
const STEPS = ["Equipment", "Muscles", "Workout"];

export default function Builder({ all }: { all: ExerciseSummary[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useStored<Goal>("gf-goal", "muscle");
  const [muscles, setMuscles] = useStored<string[]>("gf-muscles", []);
  const [equip, setEquip] = useStored<string[]>("gf-equip", []);
  const [level, setLevel] = useStored("gf-level", "intermediate");
  const [count, setCount] = useStored("gf-count", 6);
  const [plan, setPlan] = useDraft();
  const [, setActive] = useActiveWorkout();
  const [name, setName] = useState("");
  const [poster, setPoster] = useState(false);

  useEffect(() => {
    const m = params.get("muscles");
    if (m) { setMuscles(m.split(",").filter(Boolean)); setStep(2); }
    const s = Number(params.get("step"));
    if (s >= 1 && s <= 3) setStep(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const pool = useMemo(() => all.filter((e) => !equip.length || equip.includes(e.equipment)), [all, equip]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    pool.forEach((e) => e.primaryMuscles.forEach((m) => (c[m] = (c[m] ?? 0) + 1)));
    return c;
  }, [pool]);
  const enabled = Object.keys(counts);

  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const toggleRegion = (region: string) => {
    const group = (REGION_TO_MUSCLES[region] ?? [region]).filter((m) => counts[m]);
    const on = group.every((m) => muscles.includes(m));
    setMuscles(on ? muscles.filter((m) => !group.includes(m)) : [...new Set([...muscles, ...group])]);
  };
  const run = () => setPlan(generate(all, muscles, equip, level, goal, count));
  const goTo = (n: number) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const move = (i: number, d: number) => setPlan((p) => { const n = [...p]; const j = i + d; if (j < 0 || j >= n.length) return p; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const edit = (i: number, patch: Partial<(typeof plan)[number]>) => setPlan((p) => p.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const start = () => {
    setActive({ name: name || `${GOALS[goal].label} · ${muscles.slice(0, 3).join(", ") || "custom"}`, items: plan });
    router.push("/workout");
  };
  const estMin = Math.round(plan.reduce((a, b) => a + b.sets * (45 + b.restSec), 0) / 60);

  return (
    <div className="mx-auto max-w-5xl">
      {/* Stepper */}
      <ol className="card mb-6 flex items-center gap-2 p-3 sm:gap-4 sm:p-4">
        {STEPS.map((s, i) => {
          const n = i + 1;
          const done = n < step;
          return (
            <li key={s} className="flex flex-1 items-center gap-2 sm:gap-3">
              <button onClick={() => (n < 3 || plan.length) && goTo(n)} aria-label={`Step ${n}: ${s}`}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 font-bold ${n === step ? "border-accent text-accent" : done ? "border-accent bg-accent text-accent-ink" : "border-line text-muted"}`}>
                {done ? "✓" : n}
              </button>
              <div className="hidden min-w-0 sm:block">
                <p className="font-semibold leading-tight">{s}</p>
                <p className="truncate text-xs capitalize text-muted">
                  {n === 1 ? (equip.length ? equip.map((x) => EQUIPMENT_LABEL[x]).join(", ") : "Full gym") : n === 2 ? (muscles.length ? muscles.join(", ") : "Tap the body") : `${plan.length} exercises`}
                </p>
              </div>
              {n < 3 && <span className="h-px flex-1 bg-line" />}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <section>
          <h2 className="mb-1 text-center text-xl font-semibold">What equipment do you have?</h2>
          <p className="mb-5 text-center text-sm text-muted">Pick a setup or choose individual items.</p>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PRESETS.map((p) => {
              const on = JSON.stringify([...equip].sort()) === JSON.stringify([...p.equip].sort());
              return (
                <button key={p.label} onClick={() => setEquip(p.equip)} aria-pressed={on}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition ${on ? "border-accent bg-accent/10" : "border-line bg-panel hover:border-muted"}`}>
                  <EquipmentIcon name={p.icon} className="h-14 w-14" />
                  <span className="font-semibold">{p.label}</span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {EQUIPMENT.map((x) => {
              const on = equip.includes(x);
              return (
                <button key={x} onClick={() => setEquip(toggle(equip, x))} aria-pressed={on}
                  className={`relative flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition ${on ? "border-accent bg-accent/10" : "border-line bg-panel hover:border-muted"}`}>
                  {on && <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink">✓</span>}
                  <EquipmentIcon name={x} className="h-12 w-12" />
                  <span className="text-xs font-medium">{EQUIPMENT_LABEL[x]}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-6 text-center">
            <button className="btn-primary px-10 py-3 text-base" onClick={() => goTo(2)}>Continue →</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <h2 className="mb-1 text-center text-xl font-semibold">Tap the muscles you want to train</h2>
          <p className="mb-4 text-center text-sm text-muted">2–3 recommended. Greyed-out muscles have no exercises for your equipment.</p>
          <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="card p-4">
              <Anatomy primary={muscles} enabled={enabled} counts={counts} onSelect={toggleRegion} className="mx-auto max-w-xl" />
            </div>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">Or pick a group</p>
              <div className="grid grid-cols-3 gap-2">
                {MUSCLE_GROUPS.filter((g) => g.slug !== "neck").map((g) => {
                  const avail = g.muscles.filter((m) => counts[m]);
                  const on = avail.length > 0 && avail.every((m) => muscles.includes(m));
                  return (
                    <button key={g.slug} disabled={!avail.length} aria-pressed={on}
                      onClick={() => setMuscles(on ? muscles.filter((m) => !avail.includes(m)) : [...new Set([...muscles, ...avail])])}
                      className={`overflow-hidden rounded-2xl border-2 text-center transition disabled:opacity-30 ${on ? "border-accent" : "border-line hover:border-muted"}`}>
                      <div className="aspect-square bg-bg p-1"><Anatomy primary={g.muscles} focus={g.muscles} label={g.name} /></div>
                      <p className="py-1.5 text-xs font-semibold">{g.name}</p>
                    </button>
                  );
                })}
              </div>
              {muscles.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {muscles.map((m) => (
                    <button key={m} onClick={() => setMuscles(muscles.filter((x) => x !== m))} className="rounded-full bg-hot px-3 py-1 text-xs font-semibold capitalize text-black">
                      {m} ✕
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button className="btn-ghost" onClick={() => goTo(1)}>← Back</button>
            <button className="btn-primary px-10 py-3 text-base" disabled={!muscles.length} onClick={() => { run(); goTo(3); }}>Build workout →</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section>
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(GOALS) as Goal[]).map((g) => (
              <button key={g} aria-pressed={goal === g} onClick={() => { setGoal(g); setPlan(generate(all, muscles, equip, level, g, count)); }}
                className={`rounded-2xl border-2 p-3 text-left transition ${goal === g ? "border-accent bg-accent/10" : "border-line bg-panel hover:border-muted"}`}>
                <Icon name={GOAL_ICON[g]} className="h-7 w-7 text-accent" />
                <div className="font-semibold">{GOALS[g].label}</div>
                <div className="text-xs text-muted">{GOALS[g].sets} × {GOALS[g].reps}</div>
              </button>
            ))}
          </div>
          <div className="card mb-4 flex flex-wrap items-center gap-3 p-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this workout"
              className="min-w-0 flex-1 rounded-xl border border-line bg-panel-2 px-3 py-2 outline-none focus:border-accent" />
            <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level" className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm capitalize">
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm text-muted">{count} moves
              <input type="range" min={3} max={10} value={count} onChange={(e) => setCount(Number(e.target.value))} className="accent-[var(--accent)]" />
            </label>
            <button className="btn-ghost" disabled={!muscles.length} onClick={run}>↻ Shuffle all</button>
          </div>

          {plan.length === 0 ? (
            <div className="card p-10 text-center text-muted">
              No exercises yet. <button className="text-accent underline" onClick={() => goTo(2)}>Pick muscles</button> or add from the <Link href="/exercises" className="text-accent underline">library</Link>.
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between text-sm text-muted">
                <span>{plan.length} exercises · {plan.reduce((a, b) => a + b.sets, 0)} sets · ~{estMin} min</span>
                <button className="hover:text-fg" onClick={() => setPoster(!poster)}>{poster ? "List view" : "Poster view"}</button>
              </div>
              {poster ? (
                <div className="grid grid-cols-2 gap-4 rounded-3xl bg-white p-5 text-neutral-900 sm:grid-cols-3">
                  {plan.map((p) => (
                    <figure key={p.id} className="group text-center">
                      <div className="relative aspect-square">
                        {p.frames.map((f, k) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={f} src={f} alt={k ? "" : p.name} className={`absolute inset-0 h-full w-full object-contain ${k ? "opacity-0 group-hover:opacity-100" : ""}`} />
                        ))}
                      </div>
                      <figcaption className="mt-1"><b className="font-display text-xl">{p.sets}×{p.reps}</b> <span className="text-sm text-neutral-600">{p.name}</span></figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <ol className="grid gap-3 sm:grid-cols-2">
                  {plan.map((p, i) => (
                    <li key={p.id + i} className="card group flex gap-3 overflow-hidden p-2">
                      <Link href={`/exercises/${p.id}`} className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-white sm:w-32">
                        {p.frames.map((f, k) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={f} src={f} alt={k ? "" : p.name} className={`absolute inset-0 h-full w-full object-contain p-1 ${k ? "animate-[flip_1.6s_ease-in-out_infinite]" : ""}`} />
                        ))}
                        <span className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black text-xs font-bold text-white">{i + 1}</span>
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col py-1">
                        <Link href={`/exercises/${p.id}`} className="line-clamp-2 font-semibold leading-snug hover:text-accent">{p.name}</Link>
                        <div className="mt-2 flex items-center gap-1.5 text-sm">
                          <input type="number" min={1} max={10} value={p.sets} aria-label="Sets" onChange={(e) => edit(i, { sets: Number(e.target.value) || 1 })} className="w-11 rounded-lg border border-line bg-panel-2 px-1.5 py-1 text-center" />
                          <span className="text-muted">×</span>
                          <input value={p.reps} aria-label="Reps" onChange={(e) => edit(i, { reps: e.target.value })} className="w-20 rounded-lg border border-line bg-panel-2 px-2 py-1" />
                          <span className="text-xs text-muted">⏱{p.restSec}s</span>
                        </div>
                        <div className="mt-auto flex gap-1 pt-2">
                          <button className="btn-ghost px-2 py-1 text-xs" title="Move up" onClick={() => move(i, -1)}>↑</button>
                          <button className="btn-ghost px-2 py-1 text-xs" title="Move down" onClick={() => move(i, 1)}>↓</button>
                          <button className="btn-ghost px-2 py-1 text-xs" title="Swap for a similar exercise" onClick={() => edit(i, swap(all, p, plan, equip, level, goal))}>⇄ Swap</button>
                          <button className="btn-ghost ml-auto px-2 py-1 text-xs hover:text-hot" title="Remove" onClick={() => setPlan(plan.filter((_, k) => k !== i))}>✕</button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button className="btn-ghost" onClick={() => goTo(2)}>← Muscles</button>
                <button className="btn-primary px-10 py-3 text-base" onClick={start}>▶ Start workout</button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
