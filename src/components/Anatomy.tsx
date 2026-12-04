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

/** Anatomical names used for callout labels (weight-training-guide style). */
export const ANATOMY_NAME: Record<string, string> = {
  chest: "Pectoralis Major", shoulders: "Deltoids", triceps: "Triceps Brachii", biceps: "Biceps Brachii",
  lats: "Latissimus Dorsi", "middle back": "Rhomboids", traps: "Trapezius", "lower back": "Erector Spinae",
  abdominals: "Rectus Abdominis", quadriceps: "Quadriceps", hamstrings: "Hamstrings", glutes: "Gluteus Maximus",
  calves: "Gastrocnemius", forearms: "Forearm Flexors", adductors: "Adductors", abductors: "Gluteus Medius",
  neck: "Neck Muscles",
};

const BACK_MUSCLES = new Set(["lats", "middle back", "lower back", "traps", "triceps", "hamstrings", "glutes", "calves", "abductors"]);
/** Which side of the body shows these muscles best (first listed muscle breaks ties). */
export function bestSide(muscles: string[]): "front" | "back" {
  const back = muscles.filter((m) => BACK_MUSCLES.has(m)).length;
  const front = muscles.length - back;
  if (back !== front) return back > front ? "back" : "front";
  return BACK_MUSCLES.has(muscles[0]) ? "back" : "front";
}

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
  /** Light plate style: grey figure, red target muscles. */
  tone?: "dark" | "light";
  /** Draw anatomical callout labels with leader lines (front/back view only). */
  labels?: boolean;
}

const LIGHT = { primary: "#e2412b", secondary: "#f4a38f", hover: "#e2412b", enabled: "#c9ced3", disabled: "#c9ced3", outline: "#e9ecef" };

interface Callout { text: string; x: number; y: number; ty: number; left: boolean; primary: boolean }

/** Place labels left/right of the figure at their muscle's height, nudged apart so they never overlap. */
function callouts(primary: string[], secondary: string[], side: "front" | "back"): Callout[] {
  const mid = side === "front" ? 115 : 411;
  const seen = new Set<string>();
  const items: Callout[] = [];
  const add = (m: string, isP: boolean) => {
    const region = drawnRegions([m])[0];
    const box = B.boxes[region]?.[side];
    const text = ANATOMY_NAME[m] ?? titleCase(m);
    if (!box || seen.has(text)) return;
    seen.add(text);
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
    // anchor on one limb/side of the muscle so the leader line lands on it
    const left = items.filter((i) => i.left).length <= items.filter((i) => !i.left).length;
    const x = left ? Math.min(cx, mid - (box[2] - box[0]) / 4) : Math.max(cx, mid + (box[2] - box[0]) / 4);
    items.push({ text, x, y: cy, ty: cy, left, primary: isP });
  };
  primary.forEach((m) => add(m, true));
  secondary.forEach((m) => add(m, false));
  for (const left of [true, false]) {
    const col = items.filter((i) => i.left === left).sort((a, b) => a.y - b.y);
    for (let i = 1; i < col.length; i++) col[i].ty = Math.max(col[i].ty, col[i - 1].ty + 30);
  }
  return items;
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
  tone = "dark", labels = false,
}: AnatomyProps) {
  const C = tone === "light" ? LIGHT : COLORS;
  const [hover, setHover] = useState<string | null>(null);
  const p = drawnRegions(primary);
  const s = drawnRegions(secondary).filter((m) => !p.includes(m));
  const interactive = !!onSelect;
  const isEnabled = (m: string) => !enabled || drawnRegions(enabled).includes(m);

  const side = view === "back" ? "back" : "front";
  const notes = labels && view !== "both" && !focus ? callouts(primary, secondary, side) : [];
  const viewBox = focus
    ? focusBox(drawnRegions(focus))
    : notes.length
      ? (side === "front" ? "-190 0 600 462" : "135 0 560 462")
      : view === "front" ? "0 0 267 462" : view === "back" ? "267 0 268 462" : "0 0 535 462";
  // label text edges: left column ends at lx, right column starts at rx
  const lx = side === "front" ? -15 : 300, rx = side === "front" ? 245 : 525;
  const single = view !== "both" && !focus;

  const fill = (m: string) => {
    if (interactive && hover === m && isEnabled(m)) return C.hover;
    if (p.includes(m)) return C.primary;
    if (s.includes(m)) return C.secondary;
    return isEnabled(m) ? C.enabled : C.disabled;
  };

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={viewBox} className="h-full w-full" role="img"
        aria-label={label ?? `Muscle map${primary.length ? `: ${primary.join(", ")}` : ""}`}>
        {tone === "dark" && (
          <defs>
            <filter id="gf-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
        )}
        {single && (
          <defs><clipPath id={`clip-${side}`}><rect x={side === "front" ? 0 : 267} y={0} width={268} height={462} /></clipPath></defs>
        )}
        <g clipPath={single ? `url(#clip-${side})` : undefined}>
        {B.outline.map((d, i) => <path key={"o" + i} d={d} fill={C.outline} stroke={tone === "light" ? "#9aa3ab" : "#3a4652"} strokeWidth={focus ? 1.5 : 1} />)}
        {B.empty.map((d, i) => <path key={"e" + i} d={d} fill={C.disabled} />)}
        {B.muscles.map(([m, d], i) => (
          <path key={"m" + i} d={d} fill={fill(m)} stroke={tone === "light" ? "#ffffff" : "var(--bg)"} strokeWidth={0.7}
            filter={tone === "dark" && p.includes(m) ? "url(#gf-glow)" : undefined}
            style={{ transition: "fill .15s" }} />
        ))}
        </g>
        {notes.map((n) => (
          <g key={n.text} fontFamily="system-ui, sans-serif" fontSize={20} fill="#1d242c">
            <polyline points={`${n.left ? lx + 4 : rx - 4},${n.ty} ${n.left ? lx + 14 : rx - 14},${n.ty} ${n.x},${n.y}`}
              fill="none" stroke="#1d242c" strokeWidth={1} />
            <circle cx={n.x} cy={n.y} r={2.2} fill="#1d242c" />
            <text x={n.left ? lx : rx} y={n.ty + 6} textAnchor={n.left ? "end" : "start"}
              fontWeight={n.primary ? 700 : 400}>{n.text}</text>
          </g>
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
