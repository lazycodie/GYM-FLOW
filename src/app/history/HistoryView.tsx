"use client";
import Link from "next/link";
import { useHistory } from "@/lib/storage";

const day = (d: Date) => d.toISOString().slice(0, 10);

export default function HistoryView() {
  const [history, setHistory, ready] = useHistory();
  if (!ready) return null;
  if (!history.length)
    return <p className="card p-10 text-center text-muted">No workouts logged yet. <Link href="/programs" className="text-accent underline">Start a program</Link> or <Link href="/generator" className="text-accent underline">build a workout</Link>.</p>;

  const volume = (h: (typeof history)[number]) => h.exercises.reduce((a, e) => a + e.sets.reduce((b, s) => b + s.reps * s.weight, 0), 0);
  const days = new Set(history.map((h) => day(new Date(h.date))));
  let streak = 0; const d = new Date();
  if (!days.has(day(d))) d.setDate(d.getDate() - 1);
  while (days.has(day(d))) { streak++; d.setDate(d.getDate() - 1); }
  const last28 = Array.from({ length: 28 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 27 + i); return day(x); });
  const weekCount = history.filter((h) => Date.now() - +new Date(h.date) < 7 * 864e5).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Workouts", history.length], ["This week", weekCount], ["Day streak", `${streak} days`], ["Total volume", `${Math.round(history.reduce((a, h) => a + volume(h), 0)).toLocaleString()} kg`]].map(([k, v]) => (
          <div key={k as string} className="card p-4"><div className="text-xs text-muted">{k}</div><div className="font-display text-3xl font-semibold text-accent">{v}</div></div>
        ))}
      </div>
      <div className="card p-4">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-muted">Last 4 weeks</h2>
        <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(28,minmax(0,1fr))]">
          {last28.map((x) => <div key={x} title={x} className={`aspect-square rounded ${days.has(x) ? "bg-accent" : "bg-panel-2"}`} />)}
        </div>
      </div>
      <ul className="space-y-3">
        {history.map((h) => (
          <li key={h.id} className="card p-4">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">{h.name}</h3>
              <span className="text-sm text-muted">{new Date(h.date).toLocaleString()} · {Math.round(h.durationSec / 60)} min · {Math.round(volume(h))} kg</span>
            </div>
            <ul className="grid gap-1 text-sm sm:grid-cols-2">
              {h.exercises.map((e) => (
                <li key={e.id}><Link href={`/exercises/${e.id}`} className="hover:text-accent">{e.name}</Link>
                  <span className="text-muted"> — {e.sets.map((s) => `${s.weight ? s.weight + "kg×" : ""}${s.reps}`).join(", ")}</span></li>
              ))}
            </ul>
            <button className="mt-2 text-xs text-muted hover:text-hot" onClick={() => confirm("Delete this log?") && setHistory(history.filter((x) => x.id !== h.id))}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
