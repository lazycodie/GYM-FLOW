"use client";
import { useEffect, useRef, useState } from "react";

/** Step-by-step instructions with a guided mode (auto-advance + optional voice). */
export default function StepGuide({ steps }: { steps: string[] }) {
  const [current, setCurrent] = useState<number | null>(null);
  const [auto, setAuto] = useState(false);
  const [voice, setVoice] = useState(false);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (current === null) return;
    refs.current[current]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (voice && "speechSynthesis" in window) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(steps[current]));
    }
    if (!auto) return;
    const ms = Math.max(3500, steps[current].split(" ").length * 380);
    const t = setTimeout(() => setCurrent((c) => (c !== null && c < steps.length - 1 ? c + 1 : (setAuto(false), c))), ms);
    return () => clearTimeout(t);
  }, [current, auto, voice, steps]);

  useEffect(() => () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); }, []);

  const guided = current !== null;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {!guided ? (
          <button className="btn-primary" onClick={() => { setCurrent(0); setAuto(true); }}>▶ Start guided mode</button>
        ) : (
          <>
            <button className="btn-ghost" disabled={current === 0} onClick={() => { setAuto(false); setCurrent(current - 1); }}>← Prev</button>
            <button className="btn-ghost" onClick={() => setAuto(!auto)}>{auto ? "⏸ Pause" : "▶ Auto"}</button>
            <button className="btn-ghost" disabled={current === steps.length - 1} onClick={() => { setAuto(false); setCurrent(current + 1); }}>Next →</button>
            <button className="btn-ghost" onClick={() => { setCurrent(null); setAuto(false); speechSynthesis?.cancel(); }}>✕ Exit</button>
          </>
        )}
        <label className="ml-auto flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} className="accent-[var(--accent)]" />
          Read aloud
        </label>
      </div>
      <ol className="space-y-3">
        {steps.map((s, i) => {
          const on = current === i;
          const done = guided && current !== null && i < current;
          return (
            <li key={i} ref={(el) => { refs.current[i] = el; }}
              onClick={() => { setAuto(false); setCurrent(i); }}
              className={`flex cursor-pointer gap-4 rounded-xl border p-4 transition ${on ? "border-accent bg-accent/10" : "border-line bg-panel-2 hover:border-muted"} ${guided && !on ? "opacity-60" : ""}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${on ? "pulse-ring bg-accent text-accent-ink" : done ? "bg-accent/30 text-accent" : "bg-line text-fg"}`}>
                {done ? "✓" : i + 1}
              </span>
              <p className="leading-relaxed">{s}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
