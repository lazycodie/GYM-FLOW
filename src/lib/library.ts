import "server-only";
import { exercises } from "./exercises";
import type { Exercise } from "./meta";
import { CURATED_VIDEOS } from "@/data/videos";
import { PROGRAMS, type Program } from "./programs";

/*
 * Original GymFlow workout library, organised the way Darebee's library is browsed
 * (focus · type · equipment · difficulty) but generated from our own open-licensed catalogue.
 * Deterministic: the same catalogue always produces the same workouts and URLs.
 */

export const FOCUSES = [
  { key: "full-body", label: "Full Body", icon: "body", muscles: ["chest", "abdominals", "quadriceps", "shoulders", "biceps"], blurb: "Head-to-toe sessions" },
  { key: "upper-body", label: "Upper Body", icon: "body", muscles: ["chest", "shoulders", "biceps", "forearms"], blurb: "Chest, back, shoulders, arms" },
  { key: "lower-body", label: "Lower Body", icon: "body", muscles: ["quadriceps", "calves"], blurb: "Quads, hamstrings, glutes, calves" },
  { key: "abs-core", label: "Abs & Core", icon: "body", muscles: ["abdominals"], blurb: "Abs, obliques, lower back" },
  { key: "chest", label: "Chest", icon: "body", muscles: ["chest"], blurb: "Presses, flyes and push-ups" },
  { key: "back", label: "Back", icon: "body", muscles: ["lats", "middle back", "traps", "lower back"], blurb: "Rows, pull-ups and pulldowns" },
  { key: "shoulders", label: "Shoulders", icon: "body", muscles: ["shoulders"], blurb: "Presses and raises" },
  { key: "arms", label: "Arms", icon: "body", muscles: ["biceps", "forearms"], blurb: "Biceps, triceps, forearms" },
  { key: "glutes", label: "Glutes", icon: "body", muscles: ["glutes", "hamstrings"], blurb: "Hips, glutes and hamstrings" },
  { key: "hiit", label: "HIIT & Cardio", icon: "flame", muscles: [], blurb: "Fast circuits that raise the heart rate" },
  { key: "mobility", label: "Mobility & Stretch", icon: "lotus", muscles: [], blurb: "Recovery and flexibility" },
] as const;
export type Focus = (typeof FOCUSES)[number]["key"];

export const KITS = [
  { key: "none", label: "No equipment", icon: "body only", allow: ["body only"], need: null },
  { key: "dumbbells", label: "Dumbbells", icon: "dumbbell", allow: ["dumbbell", "body only"], need: "dumbbell" },
  { key: "kettlebell", label: "Kettlebell", icon: "kettlebells", allow: ["kettlebells", "body only"], need: "kettlebells" },
  { key: "bands", label: "Bands", icon: "bands", allow: ["bands", "body only"], need: "bands" },
  { key: "barbell", label: "Barbell", icon: "barbell", allow: ["barbell", "e-z curl bar", "body only"], need: "barbell" },
  { key: "gym", label: "Full gym", icon: "machine", allow: ["machine", "cable", "barbell", "dumbbell", "e-z curl bar", "body only", "kettlebells"], need: null },
] as const;
export type Kit = (typeof KITS)[number]["key"];

export const TYPES = [
  { key: "strength", label: "Strength" },
  { key: "hiit", label: "HIIT" },
  { key: "mobility", label: "Mobility" },
] as const;
export type WorkoutType = (typeof TYPES)[number]["key"];

export interface LibraryProgram extends Program {
  focus: Focus;
  kit: Kit;
  type: WorkoutType;
  featured?: boolean;
}

const UPPER = ["chest", "shoulders", "triceps", "biceps", "lats", "middle back", "traps"];
const LOWER = ["quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"];
/** Muscle "slots" filled round-robin so every workout is balanced. */
const SLOTS: Record<Focus, string[][]> = {
  "full-body": [["quadriceps", "glutes"], ["chest", "shoulders", "triceps"], ["lats", "middle back"], ["abdominals"], ["hamstrings", "glutes"], ["biceps", "shoulders"], ["calves", "quadriceps"], ["abdominals", "lower back"]],
  "upper-body": [["chest"], ["lats", "middle back"], ["shoulders"], ["triceps"], ["biceps"], ["chest", "shoulders"], ["lats", "traps"], ["forearms", "biceps"]],
  "lower-body": [["quadriceps"], ["hamstrings"], ["glutes"], ["calves"], ["quadriceps", "adductors"], ["glutes", "abductors"], ["hamstrings", "lower back"], ["quadriceps"]],
  "abs-core": [["abdominals"], ["abdominals"], ["lower back", "abdominals"], ["abdominals"]],
  chest: [["chest"], ["chest"], ["chest", "triceps"], ["chest", "shoulders"]],
  back: [["lats"], ["middle back"], ["lats", "middle back"], ["lower back", "traps"], ["biceps"]],
  shoulders: [["shoulders"], ["shoulders"], ["traps", "shoulders"], ["shoulders"]],
  arms: [["biceps"], ["triceps"], ["forearms", "biceps"], ["triceps"], ["biceps"]],
  glutes: [["glutes"], ["hamstrings"], ["glutes", "abductors"], ["glutes"], ["hamstrings", "lower back"]],
  hiit: [UPPER, LOWER, ["abdominals"], [...UPPER, ...LOWER, "abdominals"]],
  mobility: [LOWER, ["lower back", "abdominals"], UPPER, ["hamstrings", "calves"], ["chest", "shoulders", "lats"], ["glutes", "adductors"]],
};

const WORDS = [
  "Anvil", "Atlas", "Bastion", "Blaze", "Bolt", "Boulder", "Breaker", "Bronze", "Canyon", "Cinder", "Citadel", "Cobalt", "Comet",
  "Crest", "Crucible", "Cyclone", "Dagger", "Delta", "Drift", "Dynamo", "Echo", "Eclipse", "Edge", "Element", "Ember", "Engine",
  "Equinox", "Falcon", "Fathom", "Flint", "Forge", "Fortress", "Frontier", "Fulcrum", "Gale", "Garrison", "Glacier", "Granite",
  "Gravity", "Halo", "Hammer", "Harbor", "Hawk", "Helix", "Horizon", "Hurricane", "Ignite", "Iron", "Javelin", "Jolt", "Keystone",
  "Kinetic", "Lancer", "Legacy", "Lever", "Lightning", "Lynx", "Magma", "Mantle", "Marathon", "Meteor", "Monolith", "Mosaic",
  "Nebula", "Nomad", "Nova", "Oak", "Obsidian", "Onyx", "Orbit", "Outpost", "Overdrive", "Paladin", "Panther", "Paragon", "Peak",
  "Phoenix", "Pillar", "Pinnacle", "Piston", "Prism", "Pulse", "Quarry", "Quartz", "Radiant", "Rampart", "Ranger", "Raptor",
  "Rebound", "Redwood", "Relic", "Ridge", "Rift", "Rogue", "Sabre", "Sentinel", "Sequoia", "Shockwave", "Sierra", "Slate",
  "Solstice", "Sparrow", "Spartan", "Spire", "Stallion", "Steel", "Storm", "Stride", "Summit", "Surge", "Talon", "Tempest",
  "Tempo", "Thunder", "Tidal", "Timber", "Titan", "Torrent", "Tower", "Trailblazer", "Tremor", "Trident", "Tundra", "Typhoon",
  "Valor", "Vanguard", "Vector", "Velocity", "Venture", "Vertex", "Viking", "Volcano", "Vortex", "Warden", "Wildfire", "Wolf",
  "Zenith", "Zephyr", "Aegis", "Alloy", "Apex", "Arrow", "Aurora", "Avalanche", "Badger", "Beacon", "Bison", "Bramble",
  "Buffalo", "Caliber", "Catalyst", "Centaur", "Chisel", "Coyote", "Current", "Dune", "Falchion", "Fjord", "Foundry", "Gauntlet",
  "Gladiator", "Grizzly", "Guardian", "Highland", "Hydra", "Impulse", "Jaguar", "Juggernaut", "Kodiak", "Lantern", "Maverick",
  "Meridian", "Mustang", "Oracle", "Pathfinder", "Pegasus", "Polaris", "Predator", "Pyre", "Ravine", "Rhino", "Rocket", "Saber",
  "Sapphire", "Scorpion", "Serpent", "Shadow", "Shield", "Sonic", "Stoic", "Strider", "Thorn", "Throttle", "Torque", "Trek",
  "Triumph", "Turbine", "Valkyrie", "Voyager", "Whirlwind", "Wrangler", "Yeti", "Zodiac", "Basalt", "Cascade", "Fable",
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEVEL_RANK = { beginner: 1, intermediate: 2, expert: 3 } as const;
const stem = (name: string) =>
  name.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/)
    .filter((w) => w && !["dumbbell", "barbell", "kettlebell", "band", "cable", "machine", "one", "arm", "single", "leg", "with", "the", "a", "on"].includes(w))
    .slice(-2).join(" ");
const isUnilateral = (n: string) => /one[- ]arm|single|one[- ]leg|alternat|lunge|step[- ]?up|split|pistol|side plank|side bridge|kickback/i.test(n);

function pool(focus: Focus, kit: (typeof KITS)[number], diff: 1 | 2 | 3): Exercise[] {
  return exercises.filter((e) => {
    if (!(kit.allow as readonly string[]).includes(e.equipment ?? "other")) return false;
    if (LEVEL_RANK[e.level] > (diff === 1 ? 1 : diff === 2 ? 2 : 3)) return false;
    if (focus === "mobility") return e.category === "stretching";
    if (e.category === "stretching" || e.category === "strongman") return false;
    if (focus === "hiit") return ["cardio", "plyometrics"].includes(e.category) || (e.category === "strength" && e.mechanic === "compound" && e.equipment !== "machine");
    return ["strength", "powerlifting", "plyometrics", "olympic weightlifting"].includes(e.category) && (e.category !== "olympic weightlifting" || diff === 3);
  });
}

function pick(focus: Focus, kit: (typeof KITS)[number], diff: 1 | 2 | 3, n: number, seed: number): Exercise[] | null {
  const r = rng(seed);
  let cand = pool(focus, kit, diff);
  const art = cand.filter((e) => e.art || e.illus);
  if (art.length >= n * 2) cand = art; // picture-first: only illustrated moves when there are enough
  const score = (e: Exercise) =>
    (e.art ? 4 : e.illus ? 2 : 0) + (CURATED_VIDEOS[e.id] ? 2 : 0) + (e.mechanic === "compound" ? 1 : 0) +
    (kit.need && e.equipment === kit.need ? 3 : 0) + (kit.key === "gym" && ["machine", "cable", "barbell"].includes(e.equipment ?? "") ? 1.5 : 0) +
    r() * 4;
  const ranked = cand.map((e) => ({ e, s: score(e) })).sort((a, b) => b.s - a.s).map((x) => x.e);
  const chosen: Exercise[] = [];
  const stems = new Set<string>();
  const slots = SLOTS[focus];
  for (let i = 0; chosen.length < n && i < n * 4; i++) {
    const slot = slots[i % slots.length];
    const e = ranked.find((x) => !chosen.includes(x) && !stems.has(stem(x.name)) && slot.includes(x.primaryMuscles[0]));
    if (e) { chosen.push(e); stems.add(stem(e.name)); }
  }
  if (chosen.length < Math.min(n, 4)) return null;
  if (kit.need && chosen.filter((e) => e.equipment === kit.need).length < Math.ceil(chosen.length / 2)) return null;
  return chosen;
}

function prescribe(e: Exercise, type: WorkoutType, diff: 1 | 2 | 3) {
  const side = isUnilateral(e.name) ? " / side" : "";
  if (type === "mobility") return { sets: diff === 3 ? 3 : 2, reps: `${[30, 45, 60][diff - 1]} s${side}`, rest: 10 };
  if (type === "hiit") return { sets: diff + 2, reps: e.force === "static" ? `${[20, 30, 40][diff - 1]} s` : `${[30, 40, 45][diff - 1]} s`, rest: [30, 20, 15][diff - 1] };
  if (e.force === "static") return { sets: diff + 2, reps: `${[30, 45, 60][diff - 1]} s${side}`, rest: 45 };
  const reps = e.mechanic === "compound" ? ["12", "10", "6–8"][diff - 1] : ["15", "12", "10"][diff - 1];
  return { sets: diff + 2, reps: reps + side, rest: e.mechanic === "compound" ? [60, 90, 120][diff - 1] : [45, 60, 60][diff - 1] };
}

const KIT_PHRASE: Record<Kit, string> = { none: "bodyweight", dumbbells: "dumbbell", kettlebell: "kettlebell", bands: "resistance-band", barbell: "barbell", gym: "gym" };
const DIFF_WORD = ["easy", "moderate", "hard"];

function describe(focus: (typeof FOCUSES)[number], kit: Kit, type: WorkoutType, diff: 1 | 2 | 3) {
  const what = type === "mobility" ? "stretch routine" : type === "hiit" ? "conditioning circuit" : "strength workout";
  const w = DIFF_WORD[diff - 1];
  return `${/^[aeiou]/.test(w) ? "An" : "A"} ${w} ${KIT_PHRASE[kit]} ${focus.label.toLowerCase()} ${what}.`;
}

function generate(): LibraryProgram[] {
  const out: LibraryProgram[] = [];
  const usedNames = new Set<string>();
  const nameFor = (key: string) => {
    let i = hash(key) % WORDS.length;
    while (usedNames.has(WORDS[i])) i = (i + 1) % WORDS.length;
    usedNames.add(WORDS[i]);
    return WORDS[i];
  };
  const seen = new Set<string>();
  for (const f of FOCUSES) {
    const type: WorkoutType = f.key === "mobility" ? "mobility" : f.key === "hiit" ? "hiit" : "strength";
    for (const kit of KITS) {
      if (f.key === "mobility" && kit.key !== "none") continue;
      for (const diff of [1, 2, 3] as const) {
        const n = type === "mobility" ? 6 : f.key === "full-body" || f.key === "upper-body" || f.key === "lower-body" ? 5 + diff : 4 + diff;
        const key = `${f.key}-${kit.key}-${diff}`;
        const chosen = pick(f.key, kit, diff, n, hash(key));
        if (!chosen) continue;
        const sig = chosen.map((e) => e.id).sort().join("|");
        if (seen.has(sig)) continue; // identical to an easier level – skip
        seen.add(sig);
        const items = chosen.map((e) => ({ id: e.id, ...prescribe(e, type, diff) }));
        const work = type === "strength" ? 45 : type === "hiit" ? 40 : 45;
        const minutes = Math.max(10, Math.round(items.reduce((t, i) => t + i.sets * (work + i.rest), 0) / 60 / 5) * 5);
        const name = nameFor(key);
        out.push({
          slug: `${name.toLowerCase()}-${key}`,
          name,
          emoji: f.icon,
          level: (["beginner", "intermediate", "expert"] as const)[diff - 1],
          equipment: KITS.find((k) => k.key === kit.key)!.label,
          minutes,
          difficulty: diff,
          desc: describe(f, kit.key, type, diff),
          items,
          focus: f.key,
          kit: kit.key,
          type,
        });
      }
    }
  }
  return out;
}

/** Hand-written programs, tagged into the same categories. */
const FEATURED_TAGS: Record<string, Pick<LibraryProgram, "focus" | "kit" | "type">> = {
  "home-full-body": { focus: "full-body", kit: "none", type: "strength" },
  "push-day": { focus: "upper-body", kit: "gym", type: "strength" },
  "pull-day": { focus: "back", kit: "gym", type: "strength" },
  "leg-day": { focus: "lower-body", kit: "gym", type: "strength" },
  "dumbbell-only": { focus: "full-body", kit: "dumbbells", type: "strength" },
  "glute-builder": { focus: "glutes", kit: "gym", type: "strength" },
  "core-crusher": { focus: "abs-core", kit: "none", type: "strength" },
  "hiit-burn": { focus: "hiit", kit: "none", type: "hiit" },
  "mobility-flow": { focus: "mobility", kit: "none", type: "mobility" },
};

export const LIBRARY: LibraryProgram[] = [
  ...PROGRAMS.map((p) => ({ ...p, ...FEATURED_TAGS[p.slug], featured: true })),
  ...generate(),
];
