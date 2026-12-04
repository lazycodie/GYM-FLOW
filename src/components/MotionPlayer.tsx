"use client";
import { useEffect, useState } from "react";

/**
 * Animates the start/end position photos into a looping movement demo.
 * Smooth cross-fade with adjustable tempo, play/pause and frame stepping.
 */
export default function MotionPlayer({ images, name, compact = false, line = false }: { images: string[]; name: string; compact?: boolean; line?: boolean }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [tempo, setTempo] = useState(1.2); // seconds per phase
  const [view, setView] = useState<"animate" | "split">("animate");
  const bg = images[0]?.includes("exercise-dataset") ? "bg-[#d8f2fd]" : "bg-white";

  useEffect(() => {
    if (!playing || images.length < 2 || view === "split") return;
    const t = setInterval(() => setFrame((f) => (f + 1) % images.length), tempo * 1000);
    return () => clearInterval(t);
  }, [playing, tempo, images.length, view]);

  if (view === "split" && !compact) {
    return (
      <div>
        <div className="grid grid-cols-2 gap-2">
          {images.map((src, i) => (
            <figure key={src} className={`relative overflow-hidden rounded-xl ${bg} ${line ? "p-3" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${name} — ${i === 0 ? "start" : "end"} position`} className="aspect-[3/2] w-full object-contain" />
              <figcaption className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-xs">{i === 0 ? "1 · Start" : "2 · Finish"}</figcaption>
            </figure>
          ))}
        </div>
        <Controls />
      </div>
    );
  }

  return (
    <div>
      <div className={`relative overflow-hidden ${bg} ${line ? "p-3" : ""} ${compact ? "rounded-xl" : "rounded-2xl"}`}>
        {images.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt={`${name} — ${i === 0 ? "start" : "end"} position`}
            loading={compact ? "lazy" : "eager"}
            className={`${i === 0 ? "relative" : "absolute inset-0"} aspect-[3/2] w-full object-contain transition-opacity ease-in-out`}
            style={{ opacity: frame === i ? 1 : 0, transitionDuration: `${Math.min(tempo * 0.6, 0.9)}s` }} />
        ))}
        {!compact && (
          <>
            <span className="absolute bottom-3 left-3 rounded-md bg-black/75 px-2 py-1 text-xs font-medium text-white">
              {frame === 0 ? "Start position" : "Finish position"}
            </span>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-black/20">
              <div className="h-full bg-accent transition-all ease-linear"
                style={{ width: frame === 0 ? "0%" : "100%", transitionDuration: `${tempo}s` }} />
            </div>
          </>
        )}
      </div>
      {!compact && <Controls />}
    </div>
  );

  function Controls() {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <button className="btn-ghost" onClick={() => { setView("animate"); setPlaying(!playing); }}>
          {playing && view === "animate" ? "⏸ Pause" : "▶ Play"}
        </button>
        <button className="btn-ghost" onClick={() => { setPlaying(false); setView("animate"); setFrame((f) => (f + 1) % images.length); }}>
          ⏭ Step
        </button>
        <label className="flex items-center gap-2 text-muted">
          Tempo
          <select className="rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-fg" value={tempo}
            onChange={(e) => setTempo(Number(e.target.value))}>
            <option value={0.6}>Fast</option>
            <option value={1.2}>Normal</option>
            <option value={2}>Slow (learn)</option>
          </select>
        </label>
        <button className="btn-ghost ml-auto" onClick={() => setView(view === "split" ? "animate" : "split")}>
          {view === "split" ? "Animate" : "Side by side"}
        </button>
      </div>
    );
  }
}
