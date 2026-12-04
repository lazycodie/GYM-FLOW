import "server-only";
import { PROGRAMS, type Program } from "./programs";
import { frames, getExercise, isLineArt } from "./exercises";
import type { PlanItem } from "./storage";

export interface ResolvedProgram extends Omit<Program, "items"> {
  items: (PlanItem & { line: boolean })[];
  primary: string[];
  secondary: string[];
}

export function resolveProgram(p: Program): ResolvedProgram {
  const items = p.items.flatMap((i) => {
    const e = getExercise(i.id);
    return e ? [{ id: e.id, name: e.name, frames: frames(e), line: isLineArt(e), sets: i.sets, reps: i.reps, restSec: i.rest }] : [];
  });
  const count = new Map<string, number>();
  const sec = new Set<string>();
  for (const i of p.items) {
    const e = getExercise(i.id);
    e?.primaryMuscles.forEach((m) => count.set(m, (count.get(m) ?? 0) + 1));
    e?.secondaryMuscles.forEach((m) => sec.add(m));
  }
  const primary = [...count.keys()];
  return { ...p, items, primary, secondary: [...sec].filter((m) => !primary.includes(m)) };
}

export const allPrograms = () => PROGRAMS.map(resolveProgram);
export const programBySlug = (slug: string) => {
  const p = PROGRAMS.find((x) => x.slug === slug);
  return p ? resolveProgram(p) : undefined;
};
