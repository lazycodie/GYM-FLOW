import "server-only";
import type { ResolvedProgram } from "./programData";
import type { LibraryCard } from "@/app/programs/Library";

const kind = (src: string, line: boolean): LibraryCard["thumbs"][number]["kind"] =>
  line ? "line" : src.includes("exercise-dataset") ? "art" : "photo";

/** Lightweight card data for workout tiles (sent to client components). */
export const toCard = (p: ResolvedProgram): LibraryCard => ({
  slug: p.slug, name: p.name, desc: p.desc, focus: p.focus, kit: p.kit, type: p.type, equipment: p.equipment,
  difficulty: p.difficulty, minutes: p.minutes, moves: p.items.length, featured: !!p.featured, muscles: p.primary,
  thumbs: p.items.slice(0, 6).map((i) => ({ src: i.frames[0] ?? "", name: i.name, reps: i.reps, kind: kind(i.frames[0] ?? "", i.line) })),
});
