import type { ExerciseSummary } from "./meta";
import { frames } from "./meta";
import { CURATED_VIDEOS } from "@/data/videos";
import type { PlanItem } from "./storage";

export type Goal = "strength" | "muscle" | "endurance" | "mobility";

export const GOALS: Record<Goal, { label: string; sets: number; reps: string; rest: number; desc: string }> = {
  strength: { label: "Strength", sets: 5, reps: "3–6", rest: 150, desc: "Heavy, low reps, long rest" },
  muscle: { label: "Build muscle", sets: 3, reps: "8–12", rest: 90, desc: "Hypertrophy sweet spot" },
  endurance: { label: "Endurance", sets: 3, reps: "15–20", rest: 45, desc: "Light weight, short rest" },
  mobility: { label: "Mobility", sets: 2, reps: "30 s hold", rest: 15, desc: "Stretching & flexibility" },
};

export function toPlanItem(e: Pick<ExerciseSummary, "id" | "name" | "images" | "illus" | "illusFlip" | "art" | "category" | "mechanic">, goal: Goal = "muscle"): PlanItem {
  const g = GOALS[e.category === "stretching" ? "mobility" : goal];
  const isolation = e.mechanic !== "compound" && goal === "strength";
  return {
    id: e.id, name: e.name, frames: frames(e),
    sets: isolation ? 3 : g.sets, reps: isolation ? "8–10" : g.reps, restSec: isolation ? 90 : g.rest,
  };
}

const LV = { beginner: 0, intermediate: 1, expert: 2 };

export function candidates(all: ExerciseSummary[], muscle: string, equipment: string[], level: string, goal: Goal) {
  return all.filter((e) =>
    e.primaryMuscles.includes(muscle) &&
    (equipment.length === 0 || equipment.includes(e.equipment)) &&
    LV[e.level] <= LV[level as keyof typeof LV] &&
    (goal === "mobility" ? e.category === "stretching" : !["stretching", "strongman", "olympic weightlifting"].includes(e.category)),
  );
}

function weightedPick(list: ExerciseSummary[], exclude: Set<string>) {
  const pool = list.filter((e) => !exclude.has(e.id));
  if (!pool.length) return undefined;
  const w = pool.map((e) => 1 + (CURATED_VIDEOS[e.id] ? 6 : 0) + (e.art ? 7 : e.illus ? 5 : 0) + (e.mechanic === "compound" ? 2 : 0) + (e.level === "beginner" ? 1 : 0) + (e.category === "strength" ? 3 : 0) + (["other", "medicine ball", "exercise ball", "foam roll"].includes(e.equipment) ? -1 : 0));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) if ((r -= w[i]) <= 0) return pool[i];
  return pool[pool.length - 1];
}

export function generate(all: ExerciseSummary[], muscles: string[], equipment: string[], level: string, goal: Goal, count: number) {
  const picked: ExerciseSummary[] = [];
  const used = new Set<string>();
  let guard = 0;
  while (picked.length < count && guard++ < count * 6) {
    const m = muscles[picked.length % muscles.length];
    const e = weightedPick(candidates(all, m, equipment, level, goal), used);
    if (e) { picked.push(e); used.add(e.id); }
  }
  // compound lifts first, isolation after (standard programming order)
  picked.sort((a, b) => Number(b.mechanic === "compound") - Number(a.mechanic === "compound"));
  return picked.map((e) => toPlanItem(e, goal));
}

export function swap(all: ExerciseSummary[], item: PlanItem, plan: PlanItem[], equipment: string[], level: string, goal: Goal) {
  const cur = all.find((e) => e.id === item.id);
  if (!cur) return item;
  const pool = candidates(all, cur.primaryMuscles[0], equipment, level, goal);
  const e = weightedPick(pool.length > 1 ? pool : all.filter((x) => x.primaryMuscles[0] === cur.primaryMuscles[0]), new Set(plan.map((p) => p.id)));
  return e ? { ...toPlanItem(e, goal), sets: item.sets, reps: item.reps, restSec: item.restSec } : item;
}
