#!/usr/bin/env node
/**
 * Fetches the RepDB free-tier exercise dataset at build time and writes src/data/repdb.json
 * (gitignored — the licence allows in-app use with attribution but not redistributing the dataset,
 * so it is never committed; images are loaded from the CDN at runtime).
 *
 *  - matches RepDB exercises to the free-exercise-db / Everkinetic catalogue by name + equipment
 *  - converts unmatched RepDB exercises into the app's Exercise shape
 *
 * Usage: node scripts/repdb.mjs [path/to/exercises.json]   (default: download pinned commit)
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPDB_COMMIT = "240f80216db18050f19d9cd8402ca126476d2b96";
const URL = `https://cdn.jsdelivr.net/gh/sergei-argutin/exercise-dataset@${REPDB_COMMIT}/exercises.json`;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "src/data/repdb.json");

const MUSCLE = {
  pectoralis_major: "chest",
  anterior_deltoid: "shoulders", lateral_deltoid: "shoulders", posterior_deltoid: "shoulders", infraspinatus_teres_minor: "shoulders",
  triceps_brachii: "triceps", biceps_brachii: "biceps", brachialis: "biceps",
  brachioradialis: "forearms", forearm_flexors: "forearms", forearm_extensors: "forearms",
  latissimus_dorsi: "lats", rhomboids: "middle back", trapezius: "traps", erector_spinae: "lower back",
  rectus_abdominis: "abdominals", obliques: "abdominals", transverse_abdominis: "abdominals",
  serratus_anterior: "abdominals", hip_flexors: "abdominals",
  quadriceps: "quadriceps", hamstrings: "hamstrings", gluteus_maximus: "glutes",
  gluteus_medius: "abductors", abductors: "abductors", adductors: "adductors",
  gastrocnemius: "calves", soleus: "calves", tibialis_anterior: "calves",
};
const EQUIP = {
  dumbbell: "dumbbell", barbell: "barbell", kettlebell: "kettlebells", cable: "cable", ez_bar: "e-z curl bar",
  resistance_band: "bands", loop_band: "bands", stability_ball: "exercise ball", medicine_ball: "medicine ball",
  slam_ball: "medicine ball", foam_roller: "foam roll",
  pull_up_bar: "body only", flat_bench: "body only", dip_station: "body only", rings: "body only",
  suspension_trainer: "body only", plyo_box: "body only",
};
const equipOf = (e) => (e == null ? "body only" : EQUIP[e] ?? (/machine|press|curl|extension|squat|smith|sled|pec_deck|row|developer/.test(e) ? "machine" : "other"));
const CATEGORY = { strength: "strength", stretching: "stretching", cardio: "cardio", olympic: "olympic weightlifting", plyometrics: "plyometrics" };
const LEVEL = { beginner: "beginner", intermediate: "intermediate", advanced: "expert" };
const uniq = (a) => [...new Set(a)];

const STOP = new Set(["with", "the", "a", "on", "to", "of", "and", "in", "exercise", "medium", "grip", "standard", "-"]);
const SYN = [
  [/push[\s-]?ups?\b/g, "pushup"], [/pull[\s-]?ups?\b/g, "pullup"], [/chin[\s-]?ups?\b/g, "chinup"],
  [/sit[\s-]?ups?\b/g, "situp"], [/step[\s-]?ups?\b/g, "stepup"], [/\bdb\b/g, "dumbbell"], [/\bbb\b/g, "barbell"],
  [/\bkb\b/g, "kettlebell"], [/\bez\b|\be-z\b/g, "ez"], [/dumbbells/g, "dumbbell"], [/kettlebells/g, "kettlebell"],
  [/\bcurls\b/g, "curl"], [/\braises\b/g, "raise"], [/\brows\b/g, "row"], [/\bpresses\b/g, "press"], [/\bsquats\b/g, "squat"],
  [/\blunges\b/g, "lunge"], [/\bcrunches\b/g, "crunch"], [/\bdips\b/g, "dip"], [/\bflyes?\b|\bflys\b/g, "fly"],
  [/\bextensions\b/g, "extension"], [/\bshrugs\b/g, "shrug"], [/\bdeadlifts\b/g, "deadlift"], [/\bthrusts?\b/g, "thrust"],
  [/\bfull squat\b/g, "squat"],
];
function tokens(name) {
  let s = name.toLowerCase().replace(/[()/,_.:'’]/g, " ").replace(/\s+-\s+/g, " ");
  for (const [re, to] of SYN) s = s.replace(re, to);
  return new Set(s.split(/[\s-]+/).filter((t) => t && !STOP.has(t)));
}
function jaccard(a, b) {
  let i = 0;
  for (const t of a) if (b.has(t)) i++;
  return i / (a.size + b.size - i);
}

/** Hand-checked matches for key lifts the name matcher gets wrong. */
const MANUAL = {
  Barbell_Full_Squat: "squat", Barbell_Squat: "squat", Side_Lateral_Raise: "lateral-raise", "Dips_-_Triceps_Version": "dips",
  Triceps_Pushdown: "tricep-pushdown", Pushups: "push-up", Pullups: "pull-up", "Barbell_Bench_Press_-_Medium_Grip": "bench-press",
  Plank: "plank", Barbell_Deadlift: "deadlift", Hammer_Curls: "hammer-curl", "Wide-Grip_Lat_Pulldown": "lat-pulldown",
  Front_Barbell_Squat: "front-squat", Butt_Lift_Bridge: "glute-bridge", "One-Arm_Dumbbell_Row": "single-arm-db-row",
};
/** Words that change the movement: a match must agree on all of them. */
const KEY = new Set(["front", "back", "overhead", "incline", "decline", "seated", "standing", "lying", "one", "single", "arm", "leg",
  "reverse", "close", "wide", "sumo", "box", "side", "behind", "hammer", "pause", "paused", "kneeling", "split", "jump", "bulgarian",
  "zercher", "hack", "preacher", "rear", "floor", "hanging", "pistol", "concentration", "spider", "stretch", "smith", "cable", "band", "machine", "ball", "weighted", "assisted", "dumbbell", "barbell", "kettlebell", "ez"]);
const keyConflict = (a, b) => [...a].some((t) => KEY.has(t) && !b.has(t)) || [...b].some((t) => KEY.has(t) && !a.has(t));

export function build(repdb, catalogue) {
  const ours = catalogue.map((e) => ({ e, t: tokens(e.name) }));
  const pairs = [];
  for (const r of repdb) {
    const rt = tokens(r.name_en);
    const req = equipOf(r.equipment);
    for (const { e, t } of ours) {
      const s = jaccard(rt, t);
      if (s < 0.6) continue;
      if (s < 1 && keyConflict(rt, t)) continue;
      const sameEq = (e.equipment ?? "body only") === req;
      const sameMuscle = e.primaryMuscles.some((m) => (r.primary_muscles ?? []).some((x) => MUSCLE[x] === m));
      if (s === 1 || (s >= 0.75 && sameEq) || (s >= 0.66 && sameEq && sameMuscle))
        pairs.push({ r, e, s: s + (sameEq ? 0.1 : 0) + (sameMuscle ? 0.05 : 0) });
    }
  }
  pairs.sort((a, b) => b.s - a.s);
  const usedR = new Set(), usedE = new Set(), matches = {};
  const ids = new Set(repdb.map((r) => r.id)), ourIds = new Set(catalogue.map((e) => e.id));
  for (const [e, r] of Object.entries(MANUAL))
    if (ids.has(r) && ourIds.has(e)) { usedR.add(r); usedE.add(e); matches[e] = r; }
  for (const { r, e } of pairs) {
    if (usedR.has(r.id) || usedE.has(e.id)) continue;
    usedR.add(r.id); usedE.add(e.id);
    matches[e.id] = r.id;
  }
  const art = {};
  for (const r of repdb) {
    const f = r.images?.flat ?? {};
    const pics = f.start && f.peak ? [f.start, f.peak] : f.main ? [f.main] : [];
    if (!pics.length) continue;
    art[r.id] = { pics: pics.map((p) => p.replace(/^images\/flat\//, "")), muscles: uniq([...(r.primary_muscles ?? []), ...(r.secondary_muscles ?? [])]) };
  }
  const extra = repdb
    .filter((r) => !usedR.has(r.id) && art[r.id] && r.instructions_en?.length)
    .map((r) => {
      const primary = uniq((r.primary_muscles ?? []).map((m) => MUSCLE[m]).filter(Boolean));
      return {
        id: `r-${r.id}`,
        name: r.name_en,
        force: ["push", "pull", "static"].includes(r.force_type) ? r.force_type : null,
        level: LEVEL[r.difficulty] ?? "beginner",
        mechanic: r.mechanic ?? null,
        equipment: equipOf(r.equipment),
        primaryMuscles: primary,
        secondaryMuscles: uniq((r.secondary_muscles ?? []).map((m) => MUSCLE[m]).filter((m) => m && !primary.includes(m))),
        instructions: r.instructions_en,
        tips: r.tips_en ?? [],
        description: r.description_en,
        category: CATEGORY[r.category] ?? "strength",
        images: [],
        art: r.id,
      };
    })
    .filter((e) => e.primaryMuscles.length);
  return { commit: REPDB_COMMIT, matches, art, extra };
}

async function main() {
  const src = process.argv[2];
  let data;
  try {
    data = src ? JSON.parse(readFileSync(src, "utf8")) : await (await fetch(URL)).json();
  } catch (err) {
    if (existsSync(OUT)) { console.warn(`[repdb] download failed (${err.message}); keeping existing ${OUT}`); return; }
    console.warn(`[repdb] download failed (${err.message}); building without RepDB illustrations`);
    writeFileSync(OUT, JSON.stringify({ commit: REPDB_COMMIT, matches: {}, art: {}, extra: [] }));
    return;
  }
  const catalogue = [
    ...JSON.parse(readFileSync(join(root, "src/data/exercises.json"), "utf8")),
    ...JSON.parse(readFileSync(join(root, "src/data/illustrations.json"), "utf8")).extra,
  ];
  const out = build(data.exercises, catalogue);
  writeFileSync(OUT, JSON.stringify(out));
  console.log(`[repdb] ${Object.keys(out.matches).length} matched, ${out.extra.length} added, ${Object.keys(out.art).length} illustrated`);
  if (process.env.REPDB_DEBUG)
    for (const [k, v] of Object.entries(out.matches)) console.log(`${k}  ->  ${v}`);
}

main();
