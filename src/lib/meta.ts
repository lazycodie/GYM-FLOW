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
}

export const IMAGE_BASE =
  "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";

export const imageUrl = (path: string) => IMAGE_BASE + path;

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

