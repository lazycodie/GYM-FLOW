"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { ExerciseSummary } from "@/lib/meta";
import { EQUIPMENT, LEVELS, MUSCLE_GROUPS } from "@/lib/meta";
import { GOALS, generate, swap, type Goal } from "@/lib/plan";
import { useActiveWorkout, useDraft, useStored } from "@/lib/storage";

const EQUIP_PRESETS: Record<string, string[]> = {
  "🏠 No equipment": ["body only"],
  "🏋️ Dumbbells": ["body only", "dumbbell"],
  "🔔 Kettlebell": ["body only", "kettlebells"],
  "🏟️ Full gym": [],
};

export default function Builder({ all }: { all: ExerciseSummary[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [goal, setGoal] = useStored<Goal>("gf-goal", "muscle");
  const [muscles, setMuscles] = useStored<string[]>("gf-muscles", ["chest", "triceps"]);
  const [equip, setEquip] = useStored<string[]>("gf-equip", []);
  const [level, setLevel] = useStored("gf-level", "intermediate");
  const [count, setCount] = useStored("gf-count", 6);
  const [plan, setPlan] = useDraft();
  const [, setActive] = useActiveWorkout();
  const [name, setName] = useState("");

  useEffect(() => {
    const m = params.get("muscles");
    if (m) setMuscles(m.split(",").filter(Boolean));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const run = () => setPlan(generate(all, muscles, equip, level, goal, count));
  const move = (i: number, d: number) => setPlan((p) => { const n = [...p]; const j = i + d; if (j < 0 || j >= n.length) return p; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const edit = (i: number, patch: Partial<(typeof plan)[number]>) => setPlan((p) => p.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const start = () => {
    setActive({ name: name || `${GOALS[goal].label} · ${muscles.slice(0, 3).join(", ")}`, items: plan });
    router.push("/workout");
  };
  const totalSets = plan.reduce((a, b) => a + b.sets, 0);
  const estMin = Math.round(plan.reduce((a, b) => a + b.sets * (45 + b.restSec), 0) / 60);
  const pill = (on: boolean) => `rounded-full border px-3 py-1.5 text-sm capitalize transition ${on ? "border-accent bg-accent text-accent-ink" : "border-line text-muted hover:text-fg"}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      <aside className="card h-fit space-y-6 p-5 lg:sticky lg:top-20">
        <section>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">1 · Goal</h2>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(GOALS) as Goal[]).map((g) => (
              <button key={g} onClick={() => setGoal(g)} className={`rounded-xl border p-3 text-left ${goal === g ? "border-accent bg-accent/10" : "border-line hover:border-muted"}`}>
                <div className="font-semibold">{GOALS[g].label}</div>
                <div className="text-xs text-muted">{GOALS[g].desc}</div>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">2 · Target muscles</h2>
          <div className="space-y-2">
            {MUSCLE_GROUPS.filter((g) => g.slug !== "neck").map((g) => (
              <div key={g.slug} className="flex flex-wrap items-center gap-1.5">
                <span className="w-16 text-xs text-muted">{g.name}</span>
                {g.muscles.map((m) => <button key={m} className={pill(muscles.includes(m))} onClick={() => setMuscles(toggle(muscles, m))}>{m}</button>)}
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">3 · Equipment</h2>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {Object.entries(EQUIP_PRESETS).map(([k, v]) => (
              <button key={k} className={pill(JSON.stringify([...equip].sort()) === JSON.stringify([...v].sort()))} onClick={() => setEquip(v)}>{k}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {EQUIPMENT.map((x) => <button key={x} className={`${pill(equip.includes(x))} text-xs`} onClick={() => setEquip(toggle(equip, x))}>{x}</button>)}
          </div>
          {equip.length === 0 && <p className="mt-2 text-xs text-muted">No filter = everything in a full gym.</p>}
        </section>
        <section className="grid grid-cols-2 gap-3">
          <label className="text-xs font-bold uppercase tracking-widest text-muted">Level
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm normal-case capitalize tracking-normal text-fg">
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold uppercase tracking-widest text-muted">Exercises: {count}
            <input type="range" min={3} max={10} value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-3 w-full accent-[var(--accent)]" />
          </label>
        </section>
        <button className="btn-primary w-full py-3 text-base" disabled={!muscles.length} onClick={run}>⚡ Generate workout</button>
      </aside>

      <section>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this workout (optional)"
            className="min-w-0 flex-1 rounded-xl border border-line bg-panel-2 px-4 py-2 outline-none focus:border-accent" />
          {plan.length > 0 && <span className="text-sm text-muted">{plan.length} exercises · {totalSets} sets · ~{estMin} min</span>}
        </div>
        {plan.length === 0 ? (
          <div className="card grid place-items-center p-12 text-center text-muted">
            <p className="mb-4 text-5xl">🏋️</p>
            <p>Choose your options and hit <b className="text-fg">Generate</b>, or add exercises from the <Link href="/exercises" className="text-accent underline">library</Link>.</p>
          </div>
        ) : (
          <ol className="space-y-3">
            {plan.map((p, i) => (
              <li key={p.id + i} className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 sm:flex-1">
                  <span className="w-6 text-center font-display text-xl text-muted">{i + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className="h-16 w-20 shrink-0 rounded-lg bg-white object-contain" />
                  <Link href={`/exercises/${p.id}`} className="font-semibold hover:text-accent">{p.name}</Link>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <label className="flex items-center gap-1 text-muted">Sets<input type="number" min={1} max={10} value={p.sets} onChange={(e) => edit(i, { sets: Number(e.target.value) || 1 })} className="w-12 rounded-lg border border-line bg-panel-2 px-2 py-1 text-fg" /></label>
                  <label className="flex items-center gap-1 text-muted">Reps<input value={p.reps} onChange={(e) => edit(i, { reps: e.target.value })} className="w-20 rounded-lg border border-line bg-panel-2 px-2 py-1 text-fg" /></label>
                  <label className="flex items-center gap-1 text-muted">Rest<input type="number" step={15} min={0} value={p.restSec} onChange={(e) => edit(i, { restSec: Number(e.target.value) })} className="w-16 rounded-lg border border-line bg-panel-2 px-2 py-1 text-fg" />s</label>
                  <div className="ml-auto flex gap-1">
                    <button className="btn-ghost px-2.5 py-1.5" title="Move up" onClick={() => move(i, -1)}>↑</button>
                    <button className="btn-ghost px-2.5 py-1.5" title="Move down" onClick={() => move(i, 1)}>↓</button>
                    <button className="btn-ghost px-2.5 py-1.5" title="Swap for a similar exercise" onClick={() => edit(i, swap(all, p, plan, equip, level, goal))}>⇄</button>
                    <button className="btn-ghost px-2.5 py-1.5 hover:text-hot" title="Remove" onClick={() => setPlan(plan.filter((_, k) => k !== i))}>✕</button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
        {plan.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="btn-primary px-8 py-3 text-base" onClick={start}>▶ Start workout</button>
            <button className="btn-ghost" onClick={run}>↻ Regenerate</button>
            <button className="btn-ghost" onClick={() => setPlan([])}>Clear</button>
          </div>
        )}
      </section>
    </div>
  );
}
