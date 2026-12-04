import "server-only";
import raw from "@/data/exercises.json";
import illustrations from "@/data/illustrations.json";
import repdb from "@/data/repdb.json";
import type { Exercise, ExerciseSummary, MuscleGroup } from "./meta";
import { frames } from "./meta";
import { startStateOf } from "./steps";
export { frames };
export * from "./meta";

const ill = illustrations as { matches: Record<string, string>; extra: Exercise[] };
/** Generated at build time by scripts/repdb.mjs (not committed – see the RepDB licence). */
const rep = repdb as unknown as {
  matches: Record<string, string>;
  art: Record<string, { pics: string[]; muscles: string[] }>;
  extra: (Omit<Exercise, "art"> & { art: string })[];
};
const withArt = (e: Exercise, rid?: string): Exercise => {
  const a = rid ? rep.art[rid] : undefined;
  return a ? { ...e, art: a.pics, artMuscles: a.muscles } : e;
};

export const exercises: Exercise[] = [
  ...[...(raw as Exercise[]).map((e) => (ill.matches[e.id] ? { ...e, illus: ill.matches[e.id] } : e)), ...ill.extra]
    .map((e) => withArt(e, rep.matches[e.id])),
  ...rep.extra.map(({ art, ...e }) => withArt(e as Exercise, art)),
].filter((e) => (e.images.length > 0 || e.illus || e.art) && e.instructions.length > 0)
  // Drawings are [stretched, contracted]; flip them when the move starts contracted (squat, bench press…).
  .map((e) => (e.illus && startStateOf(e.instructions) === "contract" ? { ...e, illusFlip: true } : e));

const byId = new Map(exercises.map((e) => [e.id, e]));

export function getExercise(id: string) {
  return byId.get(id);
}

export function summarize(e: Exercise): ExerciseSummary {
  return {
    id: e.id,
    name: e.name,
    level: e.level,
    equipment: e.equipment ?? "other",
    category: e.category,
    mechanic: e.mechanic,
    force: e.force,
    primaryMuscles: e.primaryMuscles,
    secondaryMuscles: e.secondaryMuscles,
    images: e.images,
    ...(e.illus ? { illus: e.illus } : {}),
    ...(e.illusFlip ? { illusFlip: true } : {}),
    ...(e.art ? { art: e.art } : {}),
  };
}

export const allSummaries = () => exercises.map(summarize);

export function exercisesForMuscle(m: string) {
  return exercises.filter((e) => e.primaryMuscles.includes(m));
}

export function exercisesForGroup(g: MuscleGroup) {
  return exercises.filter((e) => e.primaryMuscles.some((m) => g.muscles.includes(m)));
}

/** Similar exercises: same primary muscle, prefer same equipment. */
export function relatedExercises(e: Exercise, n = 8) {
  return exercises
    .filter((x) => x.id !== e.id && x.primaryMuscles[0] === e.primaryMuscles[0])
    .map((x) => ({
      x,
      score:
        (x.equipment === e.equipment ? 2 : 0) +
        (x.art ? 3 : x.illus ? 2 : 0) +
        (x.mechanic === e.mechanic ? 1 : 0) +
        (x.level === e.level ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.x.name.localeCompare(b.x.name))
    .slice(0, n)
    .map((r) => r.x);
}

/** Evidence-based default prescriptions (ACSM-style ranges). */
export function prescription(e: Pick<Exercise, "category" | "mechanic" | "level">) {
  switch (e.category) {
    case "stretching":
      return { sets: "2–3", reps: "Hold 20–30 s", rest: "15 s" };
    case "cardio":
      return { sets: "1–3", reps: "30–60 s or 10–20 min", rest: "30–60 s" };
    case "plyometrics":
      return { sets: "3–4", reps: "5–8 explosive reps", rest: "60–90 s" };
    case "powerlifting":
    case "olympic weightlifting":
    case "strongman":
      return { sets: "3–5", reps: "1–5", rest: "2–4 min" };
    default:
      return e.mechanic === "compound"
        ? { sets: "3–4", reps: e.level === "beginner" ? "8–12" : "6–10", rest: "90–120 s" }
        : { sets: "2–3", reps: "10–15", rest: "60 s" };
  }
}

/** General coaching cues derived from movement pattern. */
export function coachingCues(e: Exercise): string[] {
  const cues: string[] = [];
  if (e.category === "stretching") {
    cues.push("Move into the stretch slowly — mild tension, never pain.");
    cues.push("Breathe deeply and relax further on each exhale.");
    cues.push("Don't bounce; hold a steady position.");
    return cues;
  }
  if (e.force === "push") cues.push("Exhale as you press away, inhale as you lower under control.");
  if (e.force === "pull") cues.push("Lead with the elbows and squeeze the target muscle at the end of each rep.");
  if (e.force === "static") cues.push("Brace your core and breathe steadily — don't hold your breath.");
  if (e.mechanic === "compound")
    cues.push("Brace your core before every rep and keep a neutral spine.");
  else cues.push("Keep the working joint isolated — avoid swinging or using momentum.");
  if (["barbell", "dumbbell", "kettlebells", "e-z curl bar"].includes(e.equipment ?? ""))
    cues.push("Pick a weight you can control for every rep with clean form; add load gradually.");
  if (e.category === "plyometrics")
    cues.push("Land softly with knees tracking over toes; quality beats quantity.");
  cues.push("Lower the weight slower than you lift it (≈2–3 s eccentric).");
  cues.push("Stop the set if form breaks down or you feel sharp pain.");
  return cues;
}
