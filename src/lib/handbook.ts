/* The GymFlow training handbook: plain-language guidance by experience level. */

export interface LevelGuide {
  key: "beginner" | "intermediate" | "advanced";
  difficulty: 1 | 2 | 3;
  title: string;
  experience: string;
  tagline: string;
  goal: string;
  week: { day: string; session: string }[];
  dose: { label: string; value: string }[];
  progress: string[];
  moves: string[];
  mistakes: string[];
  focusQuery: string;
}

export const LEVELS_GUIDE: LevelGuide[] = [
  {
    key: "beginner",
    difficulty: 1,
    title: "Beginner",
    experience: "New to training, or back after a long break (0–6 months)",
    tagline: "Learn the movements, build the habit.",
    goal: "Train 3 days a week for 8–12 weeks. Learn the basic patterns (squat, hinge, push, pull, carry, brace) with light loads and good form. Being consistent matters more than how hard each session is.",
    week: [
      { day: "Mon", session: "Full body A" },
      { day: "Tue", session: "Walk 30 min" },
      { day: "Wed", session: "Full body B" },
      { day: "Thu", session: "Rest / mobility" },
      { day: "Fri", session: "Full body A" },
      { day: "Sat", session: "Active: sport, cycling, hike" },
      { day: "Sun", session: "Rest" },
    ],
    dose: [
      { label: "Sets per move", value: "2–3" },
      { label: "Reps", value: "10–15" },
      { label: "Rest", value: "60–90 s" },
      { label: "Effort", value: "Stop 3–4 reps before failure" },
    ],
    progress: [
      "Once you hit the top of the rep range on every set with clean form, add the smallest weight step (or a harder variation) next session.",
      "Track every workout. Write down the weight and reps so you know what to beat next time.",
      "Muscle soreness for 1–2 days is normal in the first weeks and fades as you adapt.",
    ],
    moves: ["Goblet_Squat", "Pushups", "Butt_Lift_Bridge", "One-Arm_Dumbbell_Row", "Wide-Grip_Lat_Pulldown", "Dumbbell_Shoulder_Press", "Plank", "Dead_Bug"],
    mistakes: [
      "Going too heavy too soon. Master the movement first.",
      "Program hopping. Stick with one plan for at least 8 weeks.",
      "Skipping the warm-up and the lower body.",
      "Holding your breath. Exhale on the hard part of each rep.",
    ],
    focusQuery: "full-body",
  },
  {
    key: "intermediate",
    difficulty: 2,
    title: "Intermediate",
    experience: "Training consistently for 6 months–2 years",
    tagline: "Get strong on the big lifts, build muscle.",
    goal: "Train 4 days a week on an upper/lower split. Build strength on the main barbell lifts and add volume for the muscles you want to grow. Progress now comes week to week rather than session to session.",
    week: [
      { day: "Mon", session: "Upper: strength" },
      { day: "Tue", session: "Lower: strength" },
      { day: "Wed", session: "Rest / cardio 20–30 min" },
      { day: "Thu", session: "Upper: volume" },
      { day: "Fri", session: "Lower: volume" },
      { day: "Sat", session: "Optional HIIT or sport" },
      { day: "Sun", session: "Rest" },
    ],
    dose: [
      { label: "Sets per muscle / week", value: "10–16" },
      { label: "Reps", value: "5–8 heavy · 8–15 accessory" },
      { label: "Rest", value: "2–3 min heavy · 60–90 s accessory" },
      { label: "Effort", value: "1–3 reps in reserve" },
    ],
    progress: [
      "Double progression: work up through a rep range (e.g. 6–8), then add load and start again at the bottom.",
      "Every 5–8 weeks, take a lighter deload week (about half the sets) to recover and come back stronger.",
      "Change accessory exercises every 2–3 months. Keep the main lifts the same.",
    ],
    moves: ["Barbell_Full_Squat", "Barbell_Bench_Press_-_Medium_Grip", "Romanian_Deadlift", "Standing_Military_Press", "Pullups", "Bent_Over_Barbell_Row", "Barbell_Hip_Thrust", "Seated_Cable_Rows"],
    mistakes: [
      "Training to failure on every set. It adds fatigue without adding much growth.",
      "Ego lifting: cutting range of motion to move more weight.",
      "Too little protein and sleep for the training you are doing.",
      "Only training the muscles you can see in the mirror.",
    ],
    focusQuery: "upper-body",
  },
  {
    key: "advanced",
    difficulty: 3,
    title: "Advanced",
    experience: "2+ years of structured training",
    tagline: "Plan blocks, specialise, peak.",
    goal: "Train 4–6 days a week in planned blocks: build volume, then intensity, then peak or test. Pick one or two priorities per block (a lift, a muscle group or a skill) and maintain everything else.",
    week: [
      { day: "Mon", session: "Push" },
      { day: "Tue", session: "Pull" },
      { day: "Wed", session: "Legs" },
      { day: "Thu", session: "Rest / mobility" },
      { day: "Fri", session: "Upper (priority)" },
      { day: "Sat", session: "Lower (priority)" },
      { day: "Sun", session: "Rest" },
    ],
    dose: [
      { label: "Sets per muscle / week", value: "12–20 (priority)" },
      { label: "Reps", value: "1–5 strength · 6–12 size" },
      { label: "Rest", value: "3–5 min heavy" },
      { label: "Effort", value: "RPE 7–9, planned top sets" },
    ],
    progress: [
      "Run 3–6 week blocks with a clear goal, and change only one variable at a time.",
      "Use variations (pause, deficit, tempo, front squat) to fix weak points in the main lifts.",
      "Plan deloads instead of waiting for joints or motivation to force one.",
    ],
    moves: ["Front_Barbell_Squat", "r-pause-squat", "Deficit_Deadlift", "r-paused-bench-press", "Weighted_Pull_Ups", "Push_Press", "Ring_Dips", "r-archer-push-ups"],
    mistakes: [
      "Chasing novelty instead of progress.",
      "Ignoring small aches until they become injuries.",
      "Doing more volume when the real limit is recovery.",
      "Never testing. Run a short peak or test week now and then.",
    ],
    focusQuery: "lower-body",
  },
];

export const FUNDAMENTALS: { icon: string; title: string; points: string[] }[] = [
  { icon: "flame", title: "Warm up (5–10 min)", points: ["2–3 min of easy cardio to raise your temperature.", "Dynamic moves for the joints you will use: leg swings, arm circles, hip openers.", "2–3 ramp-up sets of your first exercise, getting lighter in reps and heavier in load."] },
  { icon: "target", title: "Form first", points: ["Brace: breathe into your belly and tighten your core before each rep.", "Keep a neutral spine and control the lowering phase (2–3 s).", "Use a full range of motion you can control. Partial reps are for advanced use only."] },
  { icon: "trophy", title: "Progressive overload", points: ["Your body only adapts when the challenge grows over time.", "Add reps, then load, then sets, one at a time.", "Small, steady jumps beat big, irregular ones."] },
  { icon: "heart", title: "Recover", points: ["Sleep 7–9 hours (8–10 for teenagers). This is where most progress happens.", "Leave about 48 hours before training the same muscle hard again.", "Walking and light mobility on rest days speed up recovery."] },
  { icon: "lungs", title: "Fuel", points: ["Protein: about 1.6–2.2 g per kg of body weight per day, spread over 3–5 meals.", "Eat mostly whole foods, plenty of plants, and enough carbohydrate to train hard.", "Drink water through the day, plus around 500 ml per hour of training."] },
  { icon: "alert", title: "Train safe", points: ["Sharp or joint pain means stop. Dull muscle burn is normal.", "Under 18: master technique with light loads first, and get coaching before lifting heavy.", "If you have a medical condition, an injury or are pregnant, check with a professional first."] },
];

export const EFFORT_SCALE = [
  { rir: "4+", rpe: "≤6", feel: "Easy. Warm-up territory" },
  { rir: "3", rpe: "7", feel: "Moderate. Could do 3 more reps" },
  { rir: "2", rpe: "8", feel: "Hard. 2 left in the tank" },
  { rir: "1", rpe: "9", feel: "Very hard. Maybe one more" },
  { rir: "0", rpe: "10", feel: "Max. No more reps possible" },
];

export const GLOSSARY: [string, string][] = [
  ["Rep", "One complete movement, e.g. one squat down and up."],
  ["Set", "A group of reps done back to back before resting."],
  ["RIR / RPE", "Reps in reserve / rate of perceived exertion: how close to failure a set was."],
  ["Compound", "A move that uses several joints and muscles, like a squat or a row."],
  ["Isolation", "A single-joint move aimed at one muscle, like a curl."],
  ["Progressive overload", "Gradually increasing the challenge so you keep adapting."],
  ["Deload", "A planned lighter week to let fatigue drop off."],
  ["Superset", "Two exercises done back to back with no rest in between."],
  ["AMRAP", "As many reps (or rounds) as possible in a set time."],
  ["EMOM", "Every minute on the minute: start a set at the top of each minute."],
  ["Tempo", "The speed of each phase of a rep, e.g. 3-1-1 (lower in 3 s, pause 1 s, lift in 1 s)."],
  ["1RM", "One-rep max: the heaviest weight you can lift once with good form."],
];
