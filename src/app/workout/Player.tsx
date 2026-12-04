"use client";
import Icon from "@/components/Icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MotionPlayer from "@/components/MotionPlayer";
import { useActiveWorkout, useHistory, useStored, type LoggedSet } from "@/lib/storage";

type SetState = LoggedSet & { done: boolean };

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((t, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = i === 2 ? 1046 : 784; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
    });
  } catch {}
}
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Player() {
  const router = useRouter();
  const [active, setActive, ready] = useActiveWorkout();
  const [, setHistory] = useHistory();
  const [log, setLog] = useStored<Record<string, SetState[]>>("gf-active-log", {});
  const [startedAt, setStartedAt] = useStored<number>("gf-active-start", 0);
  const [idx, setIdx] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const beeped = useRef(false);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  useEffect(() => { if (active && !startedAt) setStartedAt(Date.now()); }, [active, startedAt, setStartedAt]);

  const restLeft = restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0;
  useEffect(() => {
    if (restEnd && restLeft === 0 && !beeped.current) { beeped.current = true; beep(); navigator.vibrate?.(300); setRestEnd(null); }
  }, [restLeft, restEnd]);

  if (!ready) return null;
  if (!active || active.items.length === 0)
    return (
      <div className="card mx-auto max-w-lg p-10 text-center">
        <Icon name="clock" className="mx-auto mb-3 h-12 w-12 text-accent" />
        <h1 className="mb-2 font-display text-3xl font-bold uppercase">No active workout</h1>
        <p className="mb-6 text-muted">Build one or pick a ready-made program to get started.</p>
        <div className="flex justify-center gap-3"><Link href="/generator" className="btn-primary">Workout builder</Link><Link href="/programs" className="btn-ghost">Programs</Link></div>
      </div>
    );

  const item = active.items[idx];
  const sets: SetState[] = log[item.id] ?? Array.from({ length: item.sets }, () => ({ reps: parseInt(item.reps) || 10, weight: 0, done: false }));
  const writeSets = (s: SetState[]) => setLog((l) => ({ ...l, [item.id]: s }));
  const doneCount = active.items.reduce((a, it) => a + (log[it.id]?.filter((s) => s.done).length ?? 0), 0);
  const totalSets = active.items.reduce((a, it) => a + it.sets, 0);
  const elapsed = startedAt ? (now - startedAt) / 1000 : 0;

  const completeSet = (i: number) => {
    const s = sets.map((x, k) => (k === i ? { ...x, done: !x.done } : x));
    writeSets(s);
    if (!sets[i].done) {
      beeped.current = false;
      setRestEnd(Date.now() + item.restSec * 1000);
      if (s.every((x) => x.done) && idx < active.items.length - 1) setTimeout(() => setIdx(idx + 1), 600);
    }
  };

  const finish = () => {
    const entry = {
      id: crypto.randomUUID(), date: new Date().toISOString(), name: active.name, durationSec: Math.round(elapsed),
      exercises: active.items.map((it) => ({ id: it.id, name: it.name, sets: (log[it.id] ?? []).filter((s) => s.done).map(({ reps, weight }) => ({ reps, weight })) }))
        .filter((e) => e.sets.length),
    };
    if (entry.exercises.length) setHistory((h) => [entry, ...h]);
    setActive(null); setLog({}); setStartedAt(0);
    router.push("/history");
  };
  const quit = () => { if (confirm("Discard this workout?")) { setActive(null); setLog({}); setStartedAt(0); router.push("/generator"); } };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <p className="text-xs uppercase tracking-widest text-muted">In progress</p>
          <h1 className="font-display text-3xl font-bold uppercase">{active.name}</h1>
        </div>
        <div className="font-display text-3xl tabular-nums text-accent">{fmt(elapsed)}</div>
        <button className="btn-primary" onClick={finish}>✓ Finish</button>
        <button className="btn-ghost" onClick={quit}>Discard</button>
      </div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-panel-2">
        <div className="h-full bg-accent transition-all" style={{ width: `${(doneCount / totalSets) * 100}%` }} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">{idx + 1}. {item.name}</h2>
              <Link href={`/exercises/${item.id}`} target="_blank" className="shrink-0 text-sm text-accent">How-to & video ↗</Link>
            </div>
            <MotionPlayer key={item.id} images={item.frames} name={item.name} line={!!item.frames[0]?.includes("everkinetic")} />
          </div>

          <div className="card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold uppercase">Sets · target {item.reps}</h3>
              <span className="text-sm text-muted">Rest {item.restSec}s</span>
            </div>
            <div className="space-y-2">
              {sets.map((s, i) => (
                <div key={i} className={`flex items-center gap-3 rounded-xl p-2 ${s.done ? "bg-accent/10" : "bg-panel-2"}`}>
                  <span className="w-12 text-sm text-muted">Set {i + 1}</span>
                  <label className="flex items-center gap-1 text-xs text-muted">kg
                    <input type="number" min={0} step={2.5} value={s.weight} onChange={(e) => writeSets(sets.map((x, k) => (k === i ? { ...x, weight: Number(e.target.value) } : x)))}
                      className="w-20 rounded-lg border border-line bg-bg px-2 py-1.5 text-base text-fg" /></label>
                  <label className="flex items-center gap-1 text-xs text-muted">reps
                    <input type="number" min={0} value={s.reps} onChange={(e) => writeSets(sets.map((x, k) => (k === i ? { ...x, reps: Number(e.target.value) } : x)))}
                      className="w-16 rounded-lg border border-line bg-bg px-2 py-1.5 text-base text-fg" /></label>
                  <button onClick={() => completeSet(i)} aria-label={s.done ? "Undo set" : "Complete set"}
                    className={`ml-auto grid h-10 w-10 place-items-center rounded-full text-lg font-bold ${s.done ? "bg-accent text-accent-ink" : "border border-line text-muted hover:border-accent hover:text-accent"}`}>✓</button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <button className="btn-ghost text-xs" onClick={() => writeSets([...sets, { ...sets[sets.length - 1], done: false }])}>+ Add set</button>
              {sets.length > 1 && <button className="btn-ghost text-xs" onClick={() => writeSets(sets.slice(0, -1))}>− Remove set</button>}
            </div>
          </div>
          <div className="flex justify-between">
            <button className="btn-ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>← Previous</button>
            <button className="btn-ghost" disabled={idx === active.items.length - 1} onClick={() => setIdx(idx + 1)}>Next exercise →</button>
          </div>
        </div>

        <aside className="card h-fit p-3">
          <h3 className="mb-2 px-2 text-xs font-bold uppercase tracking-widest text-muted">Exercises</h3>
          <ol className="space-y-1">
            {active.items.map((it, i) => {
              const d = log[it.id]?.filter((s) => s.done).length ?? 0;
              return (
                <li key={it.id + i}>
                  <button onClick={() => setIdx(i)} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left ${i === idx ? "bg-panel-2" : "hover:bg-panel-2/60"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.frames[0]} alt="" className="h-12 w-14 rounded bg-white object-contain p-0.5" />
                    <span className="flex-1 text-sm leading-tight">{it.name}</span>
                    <span className={`text-xs ${d >= it.sets ? "text-accent" : "text-muted"}`}>{d}/{it.sets}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>

      {restEnd && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-accent/40 bg-panel/95 p-4 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-4">
            <div className="relative h-16 w-16">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <circle cx="18" cy="18" r="16" fill="none" stroke="var(--line)" strokeWidth="3" />
                <circle cx="18" cy="18" r="16" fill="none" stroke="var(--accent)" strokeWidth="3" strokeDasharray="100.5"
                  strokeDashoffset={100.5 * (1 - restLeft / Math.max(1, item.restSec))} strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 grid place-items-center font-display text-lg tabular-nums">{restLeft}</span>
            </div>
            <div className="flex-1"><p className="font-semibold">Rest</p><p className="text-sm text-muted">Up next: {sets.every((s) => s.done) ? active.items[idx + 1]?.name ?? "Finish!" : item.name}</p></div>
            <button className="btn-ghost" onClick={() => setRestEnd((r) => (r ?? Date.now()) + 15000)}>+15s</button>
            <button className="btn-primary" onClick={() => setRestEnd(null)}>Skip</button>
          </div>
        </div>
      )}
    </div>
  );
}
