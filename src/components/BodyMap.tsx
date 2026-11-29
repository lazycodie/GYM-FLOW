"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { muscleSlug, titleCase } from "@/lib/meta";

type Shape =
  | { t: "e"; cx: number; cy: number; rx: number; ry: number; rot?: number }
  | { t: "p"; d: string };
interface Region { m: string; s: Shape[] }

const mirror = (cx: number) => 220 - cx;
const pair = (m: string, cx: number, cy: number, rx: number, ry: number, rot = 0): Region => ({
  m, s: [{ t: "e", cx, cy, rx, ry, rot }, { t: "e", cx: mirror(cx), cy, rx, ry, rot: -rot }],
});

const FRONT: Region[] = [
  { m: "neck", s: [{ t: "p", d: "M101 56 h18 v14 h-18z" }] },
  { m: "traps", s: [{ t: "p", d: "M100 68 L80 80 L96 82 L104 72Z" }, { t: "p", d: "M120 68 L140 80 L124 82 L116 72Z" }] },
  pair("shoulders", 70, 90, 15, 14, -20),
  { m: "chest", s: [{ t: "p", d: "M84 82 Q100 78 108 82 L110 82 L110 116 L108 116 Q94 122 82 112 Q78 96 84 82Z" }, { t: "p", d: "M136 82 Q120 78 112 82 L112 116 Q126 122 138 112 Q142 96 136 82Z" }] },
  pair("biceps", 62, 126, 10, 22, 10),
  pair("forearms", 54, 174, 9, 25, 12),
  { m: "abdominals", s: [{ t: "p", d: "M92 122 h36 q4 0 4 4 v60 q-22 14 -44 0 v-60 q0 -4 4 -4z" }, { t: "p", d: "M82 120 l8 4 v54 l-8 -8z" }, { t: "p", d: "M138 120 l-8 4 v54 l8 -8z" }] },
  pair("abductors", 80, 206, 8, 14),
  pair("quadriceps", 94, 256, 15, 42, 4),
  { m: "adductors", s: [{ t: "p", d: "M106 214 q4 -4 8 0 l-2 40 h-4z" }] },
  pair("calves", 92, 348, 10, 32, 3),
];

const BACK: Region[] = [
  { m: "neck", s: [{ t: "p", d: "M101 56 h18 v12 h-18z" }] },
  { m: "traps", s: [{ t: "p", d: "M110 64 L80 82 L110 128 L140 82Z" }] },
  pair("shoulders", 70, 90, 15, 14, -20),
  pair("triceps", 62, 126, 10, 22, 10),
  pair("forearms", 54, 174, 9, 25, 12),
  { m: "lats", s: [{ t: "p", d: "M82 96 L100 120 L100 160 Q86 150 80 128Z" }, { t: "p", d: "M138 96 L120 120 L120 160 Q134 150 140 128Z" }] },
  { m: "middle back", s: [{ t: "p", d: "M100 122 L110 132 L120 122 L120 158 L100 158Z" }] },
  { m: "lower back", s: [{ t: "p", d: "M98 160 h24 v28 q-12 6 -24 0z" }] },
  { m: "glutes", s: [{ t: "e", cx: 98, cy: 210, rx: 16, ry: 18 }, { t: "e", cx: 122, cy: 210, rx: 16, ry: 18 }] },
  pair("hamstrings", 94, 266, 14, 38, 3),
  pair("calves", 92, 344, 12, 30, 3),
];

function Silhouette() {
  return (
    <g fill="#1d242c" stroke="#2c3640" pointerEvents="none">
      <circle cx="110" cy="34" r="21" />
      <path d="M86 70 Q110 62 134 70 L156 82 Q168 92 166 112 L178 200 Q178 210 170 210 L160 160 L150 124 L142 196 L148 300 L140 400 L126 404 L120 300 L112 220 L108 220 L100 300 L94 404 L80 400 L72 300 L78 196 L70 124 L60 160 L50 210 Q42 210 42 200 L54 112 Q52 92 64 82Z" />
    </g>
  );
}

export default function BodyMap({
  counts, primary = [], secondary = [], interactive = true, size = "lg",
}: {
  counts?: Record<string, number>; primary?: string[]; secondary?: string[]; interactive?: boolean; size?: "lg" | "sm";
}) {
  const router = useRouter();
  const [hover, setHover] = useState<string | null>(null);

  const fill = (m: string) => {
    if (hover === m) return "var(--accent)";
    if (primary.includes(m)) return "var(--hot)";
    if (secondary.includes(m)) return "#ffb199";
    return interactive ? "#3a4652" : "#2a333c";
  };

  const fig = (regions: Region[], label: string) => (
    <figure className="flex flex-col items-center">
      <svg viewBox="30 0 160 420" className={size === "lg" ? "h-[360px] w-auto sm:h-[440px]" : "h-[220px] w-auto"} role="img" aria-label={`${label} body muscle map`}>
        <Silhouette />
        {regions.map((r) => (
          <g key={r.m + label} className={interactive ? "muscle-region" : ""} fill={fill(r.m)}
            onMouseEnter={() => interactive && setHover(r.m)} onMouseLeave={() => interactive && setHover(null)}
            onClick={() => interactive && router.push(`/muscles/${muscleSlug(r.m)}`)}
            tabIndex={interactive ? 0 : -1} role={interactive ? "link" : undefined} aria-label={titleCase(r.m)}
            onKeyDown={(e) => interactive && e.key === "Enter" && router.push(`/muscles/${muscleSlug(r.m)}`)}>
            {r.s.map((s, i) =>
              s.t === "e" ? (
                <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} transform={s.rot ? `rotate(${s.rot} ${s.cx} ${s.cy})` : undefined} />
              ) : (
                <path key={i} d={s.d} />
              ),
            )}
          </g>
        ))}
      </svg>
      <figcaption className="text-xs uppercase tracking-widest text-muted">{label}</figcaption>
    </figure>
  );

  return (
    <div className="relative">
      <div className="flex justify-center gap-2 sm:gap-8">
        {fig(FRONT, "Front")}
        {fig(BACK, "Back")}
      </div>
      {interactive && (
        <div className="pointer-events-none absolute inset-x-0 top-0 text-center">
          <span className={`inline-block rounded-full bg-panel-2 px-3 py-1 text-sm transition ${hover ? "opacity-100" : "opacity-0"}`}>
            <b className="text-accent">{hover && titleCase(hover)}</b>
            {hover && counts && <span className="text-muted"> · {counts[hover] ?? 0} exercises</span>}
          </span>
        </div>
      )}
    </div>
  );
}
