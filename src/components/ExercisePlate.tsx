"use client";
import Anatomy, { bestSide } from "./Anatomy";

/**
 * Reference-plate illustration in the style of weight-training guides:
 * clean white plate, the exercise shown in its start and finish positions,
 * and an anatomy figure with the worked muscles in red and labelled.
 * All artwork is open-licensed (Everkinetic CC BY-SA, workout.lol MIT, free-exercise-db public domain).
 */
export default function ExercisePlate({
  name, frames, primary, secondary, line, compact = false,
}: {
  name: string;
  frames: string[];
  primary: string[];
  secondary: string[];
  line: boolean;
  compact?: boolean;
}) {
  const side = bestSide(primary.length ? primary : secondary);
  const poses = frames.slice(0, 2);
  return (
    <figure className="overflow-hidden rounded-xl bg-white text-[#1d242c] shadow-inner">
      <div className={`grid ${compact ? "grid-cols-[1fr_0.8fr]" : "md:grid-cols-[1.35fr_1fr]"} items-center gap-2 p-3 sm:p-4`}>
        <div className="grid grid-cols-2 gap-2">
          {poses.map((src, i) => (
            <div key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${name} – ${i === 0 ? "start" : "finish"} position`} loading="lazy"
                className={`aspect-square w-full object-contain ${line ? "contrast-[1.15]" : "rounded-lg"}`} />
              <span className="absolute left-1 top-1 flex items-center gap-1 rounded-full bg-[#1d242c] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-[#e2412b] text-[10px]">{i + 1}</span>
                {i === 0 ? "Start" : "Finish"}
              </span>
              {i === 0 && poses.length > 1 && (
                <span aria-hidden className="absolute -right-3 top-1/2 z-10 -translate-y-1/2 text-xl font-black text-[#e2412b]">➜</span>
              )}
            </div>
          ))}
        </div>
        <Anatomy primary={primary} secondary={secondary} view={side} tone="light" labels={!compact}
          className={compact ? "mx-auto h-40" : "mx-auto w-full max-w-md"} label={`Muscles worked by ${name}`} />
      </div>
      {!compact && (
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 px-4 py-2 text-xs">
          <b className="font-display text-sm uppercase tracking-wide">{name}</b>
          <span className="flex items-center gap-3 text-[#55606b]">
            <span><span className="text-[#e2412b]">■</span> Target</span>
            {secondary.length > 0 && <span><span className="text-[#f4a38f]">■</span> Synergists</span>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
