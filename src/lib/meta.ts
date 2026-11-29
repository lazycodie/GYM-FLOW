export type Level = "beginner" | "intermediate" | "expert";

export interface Exercise {
  id: string;
  name: string;
  force: string | null;
  level: Level;
  mechanic: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
  /** Everkinetic illustration number (line-art start/end poses), if available. */
  illus?: string;
  /** True when the move starts in the contracted pose, so the drawings play in reverse order. */
  illusFlip?: boolean;
  tips?: string[];
}

/** Lightweight shape sent to client components for lists and filters. */
export interface ExerciseSummary {
  id: string;
  name: string;
  level: Level;
  equipment: string;
  category: string;
  mechanic: string | null;
  force: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  images: string[];
  illus?: string;
  illusFlip?: boolean;
}

export const IMAGE_BASE =
  "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";

export const imageUrl = (path: string) => IMAGE_BASE + path;

/** Everkinetic line-art (CC BY-SA 4.0), pinned to a commit so drawings never change under us. */
export const ILLUS_BASE = "https://cdn.jsdelivr.net/gh/everkinetic/data@446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/svg/";
/** Everkinetic poses: "relaxation" = target muscle stretched, "tension" = contracted. */
export const illusUrl = (num: string, pose: "start" | "end") =>
  `${ILLUS_BASE}${num}-${pose === "start" ? "relaxation" : "tension"}.svg`;

/** Ordered [start, end] frames for an exercise: line-art drawings first, else photos. */
export function drawingFrames(e: { illus?: string; illusFlip?: boolean }) {
  if (!e.illus) return [];
  const f = [illusUrl(e.illus, "start"), illusUrl(e.illus, "end")];
  return e.illusFlip ? f.reverse() : f;
}

/** [start, end] frames: line drawings first, else photos. */
export function frames(e: { illus?: string; illusFlip?: boolean; images: string[] }, prefer: "illus" | "photo" = "illus") {
  const ill = drawingFrames(e);
  const photo = e.images.map(imageUrl);
  if (prefer === "photo" && photo.length) return photo;
  return ill.length ? ill : photo;
}

/* ---------- Muscles & groups ---------- */

export interface MuscleGroup {
  slug: string;
  name: string;
  muscles: string[];
  emoji: string;
  blurb: string;
}

export const MUSCLE_GROUPS: MuscleGroup[] = [
  { slug: "chest", name: "Chest", muscles: ["chest"], emoji: "🫁", blurb: "Pecs: presses, flyes, push-ups and dips." },
  { slug: "back", name: "Back", muscles: ["lats", "middle back", "lower back", "traps"], emoji: "🦾", blurb: "Lats, rhomboids, traps and spinal erectors." },
  { slug: "shoulders", name: "Shoulders", muscles: ["shoulders"], emoji: "🏋️", blurb: "Front, side and rear delts." },
  { slug: "arms", name: "Arms", muscles: ["biceps", "triceps", "forearms"], emoji: "💪", blurb: "Biceps, triceps and grip strength." },
  { slug: "core", name: "Core", muscles: ["abdominals"], emoji: "🎯", blurb: "Abs and obliques for a stable trunk." },
  { slug: "legs", name: "Legs", muscles: ["quadriceps", "hamstrings", "calves", "adductors", "abductors"], emoji: "🦵", blurb: "Quads, hamstrings, calves and hips." },
  { slug: "glutes", name: "Glutes", muscles: ["glutes"], emoji: "🍑", blurb: "Hip extension power for squats and hinges." },
  { slug: "neck", name: "Neck", muscles: ["neck"], emoji: "🧣", blurb: "Neck strength and mobility." },
];

export const ALL_MUSCLES = [
  "chest", "shoulders", "biceps", "triceps", "forearms", "abdominals",
  "lats", "middle back", "lower back", "traps", "neck",
  "quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors",
];

export const muscleSlug = (m: string) => m.replace(/\s+/g, "-");
export const slugToMuscle = (s: string) => s.replace(/-/g, " ");

export function groupForMuscle(m: string) {
  return MUSCLE_GROUPS.find((g) => g.muscles.includes(m));
}

export const EQUIPMENT = [
  "body only", "dumbbell", "barbell", "kettlebells", "cable", "machine",
  "bands", "e-z curl bar", "medicine ball", "exercise ball", "foam roll", "other",
];

export const CATEGORIES = [
  "strength", "stretching", "plyometrics", "cardio", "powerlifting",
  "olympic weightlifting", "strongman",
];

export const LEVELS: Level[] = ["beginner", "intermediate", "expert"];

export const titleCase = (s: string) =>
  s.replace(/\b\w/g, (c) => c.toUpperCase());

