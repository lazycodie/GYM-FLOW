"use client";
import Link from "next/link";
import { useState } from "react";
import type { ExerciseSummary } from "@/lib/meta";
import { frames, isLineArt } from "@/lib/meta";
import FavoriteButton from "./FavoriteButton";
import EquipmentIcon, { EQUIPMENT_LABEL } from "./EquipmentIcon";
import Anatomy, { bestSide } from "./Anatomy";

const LEVEL_DOTS: Record<string, number> = { beginner: 1, intermediate: 2, expert: 3 };

/** Darebee-style tile: line-art (or photo) that animates start → finish on hover/focus. */
export default function ExerciseCard({ e, reps }: { e: ExerciseSummary; reps?: string }) {
  const [hover, setHover] = useState(false);
  const [a, b] = frames(e);
  const line = isLineArt(e);
  return (
    <Link href={`/exercises/${e.id}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      className="card group block overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
      <div className={`relative aspect-[4/3] ${e.art ? "bg-[#d8f2fd]" : "bg-white"} ${line ? "p-3" : ""}`}>
        <div className="relative h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a} alt={e.name} loading="lazy" className={`absolute inset-0 h-full w-full object-contain`} />
          {b && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b} alt="" loading="lazy" aria-hidden
              className={`absolute inset-0 h-full w-full object-contain ${hover ? "animate-[flip_1.4s_ease-in-out_infinite]" : "opacity-0"}`} />
          )}
        </div>
        <Anatomy primary={e.primaryMuscles} secondary={e.secondaryMuscles} view={bestSide(e.primaryMuscles)} tone="light"
          className="pointer-events-none absolute bottom-1 right-1 h-[42%] w-[22%] rounded-md bg-white/85" label={`Works ${e.primaryMuscles.join(", ")}`} />
        <div className="absolute right-2 top-2"><FavoriteButton id={e.id} small /></div>
        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/75 py-0.5 pl-0.5 pr-2 text-[11px] text-white">
          <EquipmentIcon name={e.equipment} className="h-5 w-5" />{EQUIPMENT_LABEL[e.equipment] ?? e.equipment}
        </span>
        {reps && <span className="absolute left-2 top-2 rounded-md bg-black px-2 py-0.5 font-display text-sm font-semibold text-white">{reps}</span>}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-accent">{e.name}</h3>
        <p className="mt-1 flex items-center gap-2 text-xs capitalize text-muted">
          <span className="flex gap-0.5" title={e.level}>
            {[1, 2, 3].map((n) => <span key={n} className={`h-2 w-3 rounded-sm ${n <= LEVEL_DOTS[e.level] ? "bg-accent" : "bg-line"}`} />)}
          </span>
          {e.primaryMuscles.join(", ")}
        </p>
      </div>
    </Link>
  );
}
