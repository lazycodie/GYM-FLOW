"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export interface PlannerLevel {
  key: string;
  title: string;
  days: { day: string; session: string; workout?: { slug: string; name: string; minutes: number; moves: number } }[];
}

/** Schedule-style weekly plan: level switcher, day pills and a session table. */
export default function WeekPlanner({ levels }: { levels: PlannerLevel[] }) {
  const [lv, setLv] = useState(0);
  const [day, setDay] = useState(0);
  const L = levels[lv];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full bg-panel-2 p-1">
          {levels.map((l, i) => (
            <button key={l.key} onClick={() => setLv(i)} className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${lv === i ? "text-white" : "text-muted hover:text-fg"}`}>
              {lv === i && <motion.span layoutId="planner-level" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">{l.title}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mb-3 grid grid-cols-7 gap-1.5">
        {L.days.map((d, i) => (
          <button key={d.day} onClick={() => setDay(i)}
            className={`rounded-full py-2 text-center text-xs font-medium transition sm:text-sm ${day === i ? "bg-fg text-white" : "bg-panel text-muted hover:text-fg"}`}>
            {d.day}
          </button>
        ))}
      </div>
      <div className="card overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          {L.days.map((d, i) => (
            <motion.div key={L.key + d.day} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className={`grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 border-b border-line/70 px-4 py-4 last:border-0 sm:grid-cols-[5rem_1.2fr_1fr_auto] sm:px-6 ${day === i ? "bg-accent/[.06]" : ""}`}>
              <span className={`font-display text-lg ${day === i ? "text-accent" : ""}`}>{d.day}</span>
              <span>
                <span className="block font-medium">{d.session}</span>
                {d.workout && <span className="text-xs text-muted sm:hidden">{d.workout.name} · {d.workout.minutes} min</span>}
              </span>
              <span className="hidden text-sm text-muted sm:block">{d.workout ? `${d.workout.name} · ${d.workout.minutes} min · ${d.workout.moves} moves` : "Recovery"}</span>
              {d.workout ? (
                <Link href={`/programs/${d.workout.slug}`} className="rounded-full border border-fg/15 px-4 py-1.5 text-xs font-medium transition hover:bg-fg hover:text-white">Open</Link>
              ) : <span className="px-4 text-xs text-muted">Rest</span>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
