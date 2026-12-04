"use client";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "@/components/Icon";
import { useEffect, useMemo, useState } from "react";
import { storyboard } from "@/lib/steps";

const PHASE_COLOR: Record<string, string> = {
  Setup: "bg-sky-400 text-black", Move: "bg-accent text-accent-ink", Return: "bg-amber-400 text-black",
  Repeat: "bg-fuchsia-400 text-black", Hold: "bg-emerald-400 text-black", Tip: "bg-neutral-300 text-black",
};

/**
 * Pictorial step-by-step: every instruction becomes a picture card showing the pose for that step.
 * "Play steps" opens a full-size player with auto-advance and optional read-aloud.
 */
export default function StepGuide({ steps, frames, name, line = false }: { steps: string[]; frames: string[]; name: string; line?: boolean }) {
  const board = useMemo(() => storyboard(steps), [steps]);
  const [open, setOpen] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const [voice, setVoice] = useState(false);
  const img = (pose: "start" | "end") => frames[pose === "start" ? 0 : Math.min(1, frames.length - 1)];

  useEffect(() => {
    if (open === null) return;
    const step = board[open];
    if (voice && "speechSynthesis" in window) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(`Step ${step.n}. ${step.title}. ${step.detail}`));
    }
    if (!auto) return;
    const words = (step.title + " " + step.detail).split(" ").length;
    const t = setTimeout(() => setOpen((o) => (o !== null && o < board.length - 1 ? o + 1 : o)), Math.max(3500, words * 400));
    return () => clearTimeout(t);
  }, [open, auto, voice, board]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") { setAuto(false); setOpen((o) => Math.min(board.length - 1, (o ?? 0) + 1)); }
      if (e.key === "ArrowLeft") { setAuto(false); setOpen((o) => Math.max(0, (o ?? 0) - 1)); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  }, [open, board.length]);

  const imgCls = line ? "bg-white p-2" : "bg-white";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button className="btn-primary" onClick={() => { setAuto(true); setOpen(0); }}>▶ Play steps</button>
        <span className="text-sm text-muted">{board.length} steps · tap any picture to enlarge</span>
      </div>

      <motion.ol className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4" initial="hidden" whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}>
        {board.map((s, i) => (
          <motion.li key={i} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }}>
            <button onClick={() => { setAuto(false); setOpen(i); }}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-panel-2 text-left transition hover:-translate-y-0.5 hover:border-accent">
              <div className={`relative aspect-[4/3] w-full ${imgCls}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(s.pose)} alt={`${name} — step ${s.n} (${s.pose === "start" ? "start" : "finish"} position)`} loading="lazy"
                  className="h-full w-full object-contain" />
                <span className="absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-black font-display text-lg font-semibold text-white shadow">{s.n}</span>
                <span className={`absolute right-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${PHASE_COLOR[s.phase]}`}>{s.phase}</span>
                {s.cues.length > 0 && (
                  <div className="absolute bottom-2 left-2 flex gap-1">
                    {s.cues.slice(0, 3).map((c) => (
                      <span key={c.label} title={c.label} className="flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 text-xs text-white"><Icon name={c.icon} className="h-3.5 w-3.5" />{c.label}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex-1 p-3">
                <p className="font-semibold leading-snug">{s.title}</p>
                {s.detail && <p className="mt-1 line-clamp-2 text-xs text-muted">{s.detail}</p>}
              </div>
            </button>
          </motion.li>
        ))}
      </motion.ol>

      <AnimatePresence>
      {open !== null && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur" onClick={() => setOpen(null)} role="dialog" aria-modal
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-line bg-panel" onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}>
            <div className="grid md:grid-cols-[1.3fr_1fr]">
              <div className={`relative aspect-[4/3] ${imgCls}`}>
                {frames.map((f, k) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={f} src={f} alt="" className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500"
                    style={{ opacity: (board[open].pose === "start" ? 0 : Math.min(1, frames.length - 1)) === k ? 1 : 0 }} />
                ))}
                <span className="absolute left-3 top-3 grid h-12 w-12 place-items-center rounded-full bg-black font-display text-2xl font-semibold text-white">{board[open].n}</span>
                <span className={`absolute right-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold uppercase ${PHASE_COLOR[board[open].phase]}`}>{board[open].phase}</span>
              </div>
              <div className="flex flex-col p-5">
                <p className="text-xs uppercase tracking-widest text-muted">Step {board[open].n} of {board.length}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold leading-tight">{board[open].title}</h3>
                {board[open].detail && <p className="mt-3 leading-relaxed text-muted">{board[open].detail}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {board[open].cues.map((c) => <span key={c.label} className="chip flex items-center gap-1 text-fg"><Icon name={c.icon} className="h-3.5 w-3.5" />{c.label}</span>)}
                </div>
                <div className="mt-auto pt-6">
                  <div className="mb-3 flex gap-1.5">
                    {board.map((_, k) => (
                      <button key={k} onClick={() => { setAuto(false); setOpen(k); }} aria-label={`Step ${k + 1}`}
                        className={`h-1.5 flex-1 rounded-full ${k === open ? "bg-accent" : k < open ? "bg-accent/40" : "bg-line"}`} />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button className="btn-ghost" disabled={open === 0} onClick={() => { setAuto(false); setOpen(open - 1); }}>←</button>
                    <button className="btn-ghost" onClick={() => setAuto(!auto)}>{auto ? "⏸ Pause" : "▶ Auto"}</button>
                    <button className="btn-ghost" disabled={open === board.length - 1} onClick={() => { setAuto(false); setOpen(open + 1); }}>→</button>
                    <label className="flex items-center gap-1.5 text-sm text-muted">
                      <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} className="accent-[var(--accent)]" /> <Icon name="volume" /> Voice
                    </label>
                    <button className="btn-ghost ml-auto" onClick={() => setOpen(null)}>✕</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
