import "server-only";
import { LIBRARY, type LibraryProgram } from "./library";
import { frames, getExercise, isLineArt } from "./exercises";
import type { PlanItem } from "./storage";

export interface ResolvedProgram extends Omit<LibraryProgram, "items"> {
  items: (PlanItem & { line: boolean })[];
  primary: string[];
  secondary: string[];
}

export function resolveProgram(p: LibraryProgram): ResolvedProgram {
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

export const allPrograms = () => LIBRARY.map(resolveProgram);
export const programsWith = (id: string) => LIBRARY.filter((p) => p.items.some((i) => i.id === id));
export const programBySlug = (slug: string) => {
  const p = LIBRARY.find((x) => x.slug === slug);
  return p ? resolveProgram(p) : undefined;
};
