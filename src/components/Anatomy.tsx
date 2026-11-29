"use client";
import { useState } from "react";
import body from "@/data/body.json";
import { titleCase } from "@/lib/meta";

/*
 * Anatomical body map. Artwork adapted from workout.lol (MIT, © 2023 Vincent Will).
 * The drawing has 14 regions; muscles it doesn't draw separately are shown on their closest region.
 */
type Box = [number, number, number, number];
const B = body as unknown as {
  outline: string[];
  empty: string[];
  muscles: [string, string][];
  hit: [string, string][];
  boxes: Record<string, { front?: Box; back?: Box }>;
};

/** App muscle → drawn region(s). */
const DRAWN: Record<string, string[]> = {
  "middle back": ["lats", "traps"],
  adductors: ["quadriceps"],
  abductors: ["glutes"],
  neck: ["traps"],
};
export const drawnRegions = (muscles: string[]) =>
  [...new Set(muscles.flatMap((m) => DRAWN[m] ?? [m]))];

export interface AnatomyProps {
  primary?: string[];
  secondary?: string[];
  /** Muscles with exercises available (shown lighter, clickable). Omit = all enabled. */
  enabled?: string[];
  onSelect?: (muscle: string) => void;
  counts?: Record<string, number>;
  view?: "both" | "front" | "back";
  /** Zoom to these muscles (icon mode). */
  focus?: string[];
  className?: string;
  label?: string;
}

const COLORS = {
  primary: "var(--hot)",
  secondary: "#ffb199",
  hover: "var(--accent)",
  enabled: "#4a5866",
  disabled: "#2a333c",
  outline: "#1d242c",
};

function focusBox(regions: string[]): string {
  const pick = (side: "front" | "back") =>
    regions.map((r) => B.boxes[r]?.[side]).filter(Boolean) as Box[];
  const front = pick("front");
  const back = pick("back");
  const boxes = front.length >= back.length ? front : back;
  if (!boxes.length) return "0 0 535 462";
  let [x0, y0, x1, y1] = [
    Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])),
    Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3])),
  ];
  const pad = 22;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const w = x1 - x0, h = y1 - y0, s = Math.max(w, h);
  return `${x0 - (s - w) / 2} ${y0 - (s - h) / 2} ${s} ${s}`;
}

export default function Anatomy({
  primary = [], secondary = [], enabled, onSelect, counts, view = "both", focus, className = "", label,
}: AnatomyProps) {
  const [hover, setHover] = useState<string | null>(null);
  const p = drawnRegions(primary);
  const s = drawnRegions(secondary).filter((m) => !p.includes(m));
  const interactive = !!onSelect;
  const isEnabled = (m: string) => !enabled || drawnRegions(enabled).includes(m);

  const viewBox = focus
    ? focusBox(drawnRegions(focus))
    : view === "front" ? "0 0 267 462" : view === "back" ? "267 0 268 462" : "0 0 535 462";

  const fill = (m: string) => {
    if (interactive && hover === m && isEnabled(m)) return COLORS.hover;
    if (p.includes(m)) return COLORS.primary;
    if (s.includes(m)) return COLORS.secondary;
    return isEnabled(m) ? COLORS.enabled : COLORS.disabled;
  };

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={viewBox} className="h-full w-full" role="img"
        aria-label={label ?? `Muscle map${primary.length ? `: ${primary.join(", ")}` : ""}`}>
        {B.outline.map((d, i) => <path key={"o" + i} d={d} fill={COLORS.outline} stroke="#3a4652" strokeWidth={focus ? 1.5 : 1} />)}
        {B.empty.map((d, i) => <path key={"e" + i} d={d} fill={COLORS.disabled} />)}
        {B.muscles.map(([m, d], i) => (
          <path key={"m" + i} d={d} fill={fill(m)} stroke="var(--bg)" strokeWidth={0.7}
            style={{ transition: "fill .15s" }} />
        ))}
        {interactive &&
          B.hit.map(([m, d], i) => (
            <path key={"h" + i} d={d} fill="transparent"
              className={isEnabled(m) ? "cursor-pointer" : "cursor-not-allowed"}
              onMouseEnter={() => setHover(m)} onMouseLeave={() => setHover(null)}
              onClick={() => isEnabled(m) && onSelect?.(m)}>
              <title>{titleCase(m)}</title>
            </path>
          ))}
      </svg>
      {interactive && (
        <div className="pointer-events-none absolute inset-x-0 top-0 text-center">
          <span className={`inline-block rounded-full bg-panel-2/95 px-3 py-1 text-sm shadow transition ${hover ? "opacity-100" : "opacity-0"}`}>
            <b className="text-accent">{hover && titleCase(hover)}</b>
            {hover && counts && <span className="text-muted"> · {counts[hover] ?? 0} exercises</span>}
          </span>
        </div>
      )}
      {!focus && view === "both" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-around text-[10px] uppercase tracking-widest text-muted">
          <span>Front</span><span>Back</span>
        </div>
      )}
    </div>
  );
}

/** Drawn region keys that the app's muscle names resolve to, for click handling. */
export const REGION_TO_MUSCLES: Record<string, string[]> = {
  lats: ["lats", "middle back"],
  traps: ["traps"],
  quadriceps: ["quadriceps", "adductors"],
  glutes: ["glutes", "abductors"],
};
