"use client";
import Link from "next/link";
import { useState } from "react";
import type { ExerciseSummary } from "@/lib/meta";
import { IMAGE_BASE } from "@/lib/meta";
import FavoriteButton from "./FavoriteButton";

const LEVEL_COLOR: Record<string, string> = {
  beginner: "text-emerald-400",
  intermediate: "text-amber-400",
  expert: "text-hot",
};

/** Card that animates start → finish on hover (or tap on touch devices). */
export default function ExerciseCard({ e }: { e: ExerciseSummary }) {
  const [hover, setHover] = useState(false);
  const [a, b] = e.images;
  return (
    <Link href={`/exercises/${e.id}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="card group overflow-hidden transition hover:-translate-y-0.5 hover:border-accent/60">
      <div className="relative aspect-[3/2] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMAGE_BASE + a} alt={e.name} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
        {b && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={IMAGE_BASE + b} alt="" loading="lazy" aria-hidden
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${hover ? "animate-[flip_1.4s_ease-in-out_infinite]" : "opacity-0"}`} />
        )}
        <div className="absolute right-2 top-2"><FavoriteButton id={e.id} small /></div>
        <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[11px] capitalize">{e.equipment}</span>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-accent">{e.name}</h3>
        <p className="mt-1 text-xs capitalize text-muted">
          <span className={LEVEL_COLOR[e.level]}>●</span> {e.level} · {e.primaryMuscles.join(", ")}
        </p>
      </div>
    </Link>
  );
}
