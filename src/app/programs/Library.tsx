"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import EquipmentIcon from "@/components/EquipmentIcon";
import Anatomy, { bestSide } from "@/components/Anatomy";
import Icon from "@/components/Icon";
import { motion } from "framer-motion";
import { Reveal } from "@/components/motion";

export interface CardThumb { src: string; name: string; reps: string; kind: "art" | "line" | "photo" }
export interface LibraryCard {
  slug: string; name: string; desc: string; focus: string; kit: string; type: string; equipment: string;
  difficulty: 1 | 2 | 3; minutes: number; moves: number; featured: boolean; thumbs: CardThumb[]; muscles: string[];
}
interface Opt { key: string; label: string; icon?: string; blurb?: string; muscles?: readonly string[] }

const DURATIONS = [
  { key: "short", label: "≤ 20 min", test: (m: number) => m <= 20 },
  { key: "mid", label: "20–40 min", test: (m: number) => m > 20 && m <= 40 },
  { key: "long", label: "40+ min", test: (m: number) => m > 40 },
];
const SORTS = [
  { key: "featured", label: "Recommended" },
  { key: "easy", label: "Easiest first" },
  { key: "hard", label: "Hardest first" },
  { key: "short", label: "Shortest first" },
  { key: "az", label: "A → Z" },
];
const DIFF_LABEL = ["", "Easy", "Medium", "Hard"];

function Bars({ n, dark = false }: { n: number; dark?: boolean }) {
  return (
    <span className="inline-flex items-end gap-0.5" aria-label={`Difficulty ${n} of 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} style={{ height: 4 + i * 3 }} className={`w-1.5 rounded-sm ${i <= n ? (dark ? "bg-neutral-900" : "bg-accent") : dark ? "bg-neutral-300" : "bg-line"}`} />
      ))}
    </span>
  );
}

export function WorkoutCard({ p }: { p: LibraryCard }) {
  return (
    <Link href={`/programs/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white text-neutral-900 ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-accent/10">
      <div className="flex items-start justify-between gap-2 px-4 pt-4">
        <div className="min-w-0">
          <h3 className="truncate font-display text-3xl font-semibold leading-none ">{p.name}</h3>
          <p className="mt-1 truncate text-[11px] font-bold uppercase tracking-widest text-neutral-500">{p.desc.replace(/^A |\.$/g, "")}</p>
        </div>
        {p.featured && <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Pick</span>}
      </div>
      <div className="grid grid-cols-3 gap-1.5 p-3">
        {p.thumbs.map((t, i) => (
          <figure key={i} className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.src} alt={t.name} loading="lazy"
              className={`aspect-square w-full rounded-lg ${t.kind === "art" ? "bg-[#d8f2fd] object-contain" : t.kind === "line" ? "object-contain p-1" : "object-cover grayscale contrast-125"}`} />
            <figcaption className="mt-0.5 truncate text-[10px] leading-tight text-neutral-600"><b className="text-neutral-900">{t.reps}</b></figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-200 bg-neutral-50 px-4 py-2.5 text-xs">
        <span className="flex items-center gap-1.5 font-semibold"><Bars n={p.difficulty} dark /> {DIFF_LABEL[p.difficulty]}</span>
        <span className="text-neutral-500">{p.minutes} min · {p.moves} moves</span>
        <span className="flex items-center gap-1 text-neutral-600"><EquipmentIcon name={kitIcon(p.kit)} className="h-5 w-5" /></span>
      </div>
    </Link>
  );
}

const KIT_ICON: Record<string, string> = { none: "body only", dumbbells: "dumbbell", kettlebell: "kettlebells", bands: "bands", barbell: "barbell", gym: "machine" };
const kitIcon = (k: string) => KIT_ICON[k] ?? "other";

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${on ? "border-accent bg-accent text-accent-ink" : "border-line text-muted hover:border-accent/60 hover:text-fg"}`}>
      {children}
    </button>
  );
}

export default function Library({ cards, focuses, kits, types }: { cards: LibraryCard[]; focuses: Opt[]; kits: Opt[]; types: Opt[] }) {
  const [focus, setFocus] = useState<string | null>(null);
  const [kit, setKit] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [diff, setDiff] = useState<number | null>(null);
  const [dur, setDur] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("focus")) setFocus(sp.get("focus"));
    if (sp.get("kit")) setKit(sp.get("kit"));
  }, []);

  const filtered = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const d = DURATIONS.find((x) => x.key === dur);
    const list = cards.filter((c) =>
      (!focus || c.focus === focus) && (!kit || c.kit === kit) && (!type || c.type === type) && (!diff || c.difficulty === diff) &&
      (!d || d.test(c.minutes)) &&
      words.every((w) => `${c.name} ${c.desc} ${c.equipment} ${c.muscles.join(" ")} ${c.thumbs.map((t) => t.name).join(" ")}`.toLowerCase().includes(w)));
    const by: Record<string, (a: LibraryCard, b: LibraryCard) => number> = {
      featured: (a, b) => Number(b.featured) - Number(a.featured),
      easy: (a, b) => a.difficulty - b.difficulty || a.minutes - b.minutes,
      hard: (a, b) => b.difficulty - a.difficulty || b.minutes - a.minutes,
      short: (a, b) => a.minutes - b.minutes,
      az: (a, b) => a.name.localeCompare(b.name),
    };
    return [...list].sort(by[sort]);
  }, [cards, focus, kit, type, diff, dur, q, sort]);

  const filtering = !!(focus || kit || type || diff || dur || q);
  const reset = () => { setFocus(null); setKit(null); setType(null); setDiff(null); setDur(null); setQ(""); };
  const count = (k: string) => cards.filter((c) => c.focus === k).length;

  return (
    <div>
      {/* Focus tiles */}
      <div className="-mx-4 mb-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {focuses.map((f) => (
          <button key={f.key} onClick={() => setFocus(focus === f.key ? null : f.key)} aria-pressed={focus === f.key}
            className={`card min-w-[9.5rem] snap-start p-3 text-left transition hover:border-accent/60 ${focus === f.key ? "border-accent bg-accent/10" : ""}`}>
            <FocusIcon f={f} />
            <div className="mt-1 font-display text-lg font-semibold leading-tight">{f.label}</div>
            <div className="text-xs text-muted">{count(f.key)} workouts</div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card mb-6 space-y-3 p-3 sm:p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search workouts, muscles or moves…"
            className="flex-1 rounded-xl border border-line bg-panel-2 px-4 py-2.5 placeholder:text-muted focus:border-accent focus:outline-none" aria-label="Search workouts" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-line bg-panel-2 px-3 py-2.5 focus:border-accent focus:outline-none sm:w-48" aria-label="Sort">
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {types.map((t) => <Chip key={t.key} on={type === t.key} onClick={() => setType(type === t.key ? null : t.key)}>{t.label}</Chip>)}
          <span className="mx-1 w-px shrink-0 bg-line" />
          {[1, 2, 3].map((n) => (
            <Chip key={n} on={diff === n} onClick={() => setDiff(diff === n ? null : n)}><Bars n={n} /> {DIFF_LABEL[n]}</Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-line" />
          {DURATIONS.map((d) => <Chip key={d.key} on={dur === d.key} onClick={() => setDur(dur === d.key ? null : d.key)}>{d.label}</Chip>)}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {kits.map((k) => (
            <Chip key={k.key} on={kit === k.key} onClick={() => setKit(kit === k.key ? null : k.key)}>
              <EquipmentIcon name={k.icon ?? "other"} className="h-5 w-5" />{k.label}
            </Chip>
          ))}
        </div>
      </div>

      {filtering ? (
        <>
          <div className="mb-3 flex items-center justify-between text-sm">
            <span><b>{filtered.length}</b> <span className="text-muted">workouts</span></span>
            <button onClick={reset} className="text-muted hover:text-fg">Clear filters ✕</button>
          </div>
          {filtered.length ? (
            <motion.div key={`${focus}${kit}${type}${diff}${dur}${sort}`} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
              initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }}>
              {filtered.map((p, i) => (
                <motion.div key={p.slug} variants={i < 12 ? { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } } : undefined}>
                  <WorkoutCard p={p} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="card p-8 text-center text-muted">No workouts match. Try removing a filter.</p>
          )}
        </>
      ) : (
        <div className="space-y-10">
          <Row title="Editor's picks" sub="Hand-built classics to start with" items={cards.filter((c) => c.featured)} />
          {focuses.map((f) => (
            <Row key={f.key} title={f.label} sub={f.blurb} items={cards.filter((c) => c.focus === f.key && !c.featured)}
              onAll={() => { setFocus(f.key); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          ))}
        </div>
      )}
    </div>
  );
}

function FocusIcon({ f }: { f: Opt }) {
  if (f.muscles?.length)
    return <Anatomy primary={[...f.muscles]} view={bestSide([...f.muscles])} className="h-14 w-10" label={f.label} />;
  return <span className="grid h-14 w-10 place-items-center text-accent"><Icon name={f.icon ?? "target"} className="h-8 w-8" /></span>;
}

function Row({ title, sub, items, onAll }: { title: string; sub?: string; items: LibraryCard[]; onAll?: () => void }) {
  if (!items.length) return null;
  return (
    <Reveal>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold ">{title} <span className="text-base text-muted">({items.length})</span></h2>
          {sub && <p className="text-sm text-muted">{sub}</p>}
        </div>
        {onAll && items.length > 3 && <button onClick={onAll} className="shrink-0 text-sm font-semibold text-accent hover:underline">See all →</button>}
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
        {items.slice(0, 10).map((p) => <div key={p.slug} className="w-[82vw] shrink-0 snap-start sm:w-[22rem]"><WorkoutCard p={p} /></div>)}
      </div>
    </Reveal>
  );
}
