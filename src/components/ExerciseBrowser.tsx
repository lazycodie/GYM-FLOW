"use client";
import { useEffect, useMemo, useState } from "react";
import type { ExerciseSummary } from "@/lib/meta";
import { CATEGORIES, EQUIPMENT, LEVELS } from "@/lib/meta";
import { CURATED_VIDEOS } from "@/data/videos";
import ExerciseCard from "./ExerciseCard";
import EquipmentIcon, { EQUIPMENT_LABEL } from "./EquipmentIcon";

const PAGE = 36;

export default function ExerciseBrowser({
  items, muscles, initialMuscle = "all",
}: { items: ExerciseSummary[]; muscles?: string[]; initialMuscle?: string }) {
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState(initialMuscle);
  const [equip, setEquip] = useState<string[]>([]);
  const [level, setLevel] = useState("all");
  const [category, setCategory] = useState("all");
  const [videoOnly, setVideoOnly] = useState(false);
  const [drawnOnly, setDrawnOnly] = useState(false);
  const [sort, setSort] = useState("relevance");
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("q");
    if (v) setQ(v);
  }, []);

  const filtered = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = items.filter((e) => {
      if (muscle !== "all" && !e.primaryMuscles.includes(muscle)) return false;
      if (equip.length && !equip.includes(e.equipment)) return false;
      if (level !== "all" && e.level !== level) return false;
      if (category !== "all" && e.category !== category) return false;
      if (videoOnly && !CURATED_VIDEOS[e.id]) return false;
      if (drawnOnly && !e.illus && !e.art) return false;
      if (terms.length) {
        const hay = `${e.name} ${e.equipment} ${e.primaryMuscles.join(" ")} ${e.secondaryMuscles.join(" ")}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const lv = { beginner: 0, intermediate: 1, expert: 2 };
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "easy") list.sort((a, b) => lv[a.level] - lv[b.level] || a.name.localeCompare(b.name));
    else if (sort === "hard") list.sort((a, b) => lv[b.level] - lv[a.level] || a.name.localeCompare(b.name));
    else
      list.sort((a, b) =>
        Number(!!CURATED_VIDEOS[b.id]) - Number(!!CURATED_VIDEOS[a.id]) ||
        Number(!!b.art) - Number(!!a.art) ||
        Number(!!b.illus) - Number(!!a.illus) ||
        Number(b.mechanic === "compound") - Number(a.mechanic === "compound") ||
        Number(b.category === "strength") - Number(a.category === "strength") ||
        a.name.localeCompare(b.name));
    return list;
  }, [items, q, muscle, equip, level, category, videoOnly, drawnOnly, sort]);

  const availEquip = useMemo(() => EQUIPMENT.filter((x) => items.some((e) => e.equipment === x)), [items]);
  const reset = () => { setQ(""); setMuscle(initialMuscle); setEquip([]); setLevel("all"); setCategory("all"); setVideoOnly(false); setDrawnOnly(false); setLimit(PAGE); };
  const sel = "rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm capitalize outline-none focus:border-accent";

  return (
    <div>
      <div className="card sticky top-16 z-30 mb-6 space-y-3 p-3 sm:p-4">
        <div className="flex flex-col gap-2 lg:flex-row">
          <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Search exercises, e.g. “incline dumbbell”"
            className="flex-1 rounded-xl border border-line bg-panel-2 px-4 py-2 outline-none focus:border-accent" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {muscles && muscles.length > 1 && (
              <select className={sel} value={muscle} onChange={(e) => setMuscle(e.target.value)}>
                <option value="all">All muscles</option>
                {muscles.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            )}
            <select className={sel} value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">Any level</option>
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <select className={sel} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">Any type</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className={sel} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="relevance">Best first</option>
              <option value="az">A → Z</option>
              <option value="easy">Easiest first</option>
              <option value="hard">Hardest first</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {availEquip.map((x) => {
            const on = equip.includes(x);
            return (
              <button key={x} onClick={() => setEquip(on ? equip.filter((y) => y !== x) : [...equip, x])}
                aria-pressed={on}
                className={`flex shrink-0 items-center gap-1 rounded-full border py-0.5 pl-0.5 pr-3 text-xs ${on ? "border-accent bg-accent/15 text-fg" : "border-line text-muted hover:text-fg"}`}>
                <EquipmentIcon name={x} className="h-6 w-6" />{EQUIPMENT_LABEL[x]}
              </button>
            );
          })}
          <button onClick={() => setDrawnOnly(!drawnOnly)} aria-pressed={drawnOnly}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs ${drawnOnly ? "border-accent bg-accent text-accent-ink" : "border-line text-muted hover:text-fg"}`}>
            Illustrated
          </button>
          <button onClick={() => setVideoOnly(!videoOnly)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs ${videoOnly ? "border-hot bg-hot text-black" : "border-line text-muted hover:text-fg"}`}>
            ▶ Has video
          </button>
        </div>
      </div>

      {muscles && muscles.length > 1 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {["all", ...muscles].map((m) => (
            <button key={m} onClick={() => setMuscle(m)}
              className={`rounded-xl px-4 py-2 text-sm font-medium capitalize ${muscle === m ? "bg-accent text-accent-ink" : "bg-panel-2 text-muted hover:text-fg"}`}>
              {m === "all" ? "All" : m} <span className="opacity-60">{m === "all" ? items.length : items.filter((e) => e.primaryMuscles.includes(m)).length}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span><b className="text-fg">{filtered.length}</b> exercises</span>
        <button onClick={reset} className="hover:text-fg">Reset filters</button>
      </div>

      {filtered.length === 0 ? (
        <p className="card p-10 text-center text-muted">No exercises match. Try removing a filter.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.slice(0, limit).map((e) => <ExerciseCard key={e.id} e={e} />)}
        </div>
      )}
      {limit < filtered.length && (
        <div className="mt-8 text-center">
          <button className="btn-ghost" onClick={() => setLimit(limit + PAGE)}>Load more ({filtered.length - limit} left)</button>
        </div>
      )}
    </div>
  );
}
