export interface Program {
  slug: string;
  name: string;
  emoji: string;
  level: "beginner" | "intermediate" | "expert";
  equipment: string;
  minutes: number;
  desc: string;
  /** Darebee-style difficulty bars, 1–3. */
  difficulty: 1 | 2 | 3;
  items: { id: string; sets: number; reps: string; rest: number }[];
}

const x = (id: string, sets: number, reps: string, rest = 90) => ({ id, sets, reps, rest });

export const PROGRAMS: Program[] = [
  { slug: "home-full-body", name: "Home Full Body", emoji: "🏠", level: "beginner", equipment: "No equipment", minutes: 25, difficulty: 1,
    desc: "A complete bodyweight session for anywhere — no gear needed.",
    items: [x("Bodyweight_Squat", 3, "15", 60), x("Pushups", 3, "8–12", 60), x("Bodyweight_Walking_Lunge", 3, "10 / leg", 60), x("Butt_Lift_Bridge", 3, "15", 45), x("Plank", 3, "30–45 s", 45), x("Mountain_Climbers", 3, "30 s", 45)] },
  { slug: "push-day", name: "Push Day", emoji: "🫸", level: "intermediate", equipment: "Gym", minutes: 55, difficulty: 2,
    desc: "Chest, shoulders and triceps — the classic PPL push session.",
    items: [x("Barbell_Bench_Press_-_Medium_Grip", 4, "6–8", 150), x("Incline_Dumbbell_Press", 3, "8–10", 120), x("Dumbbell_Shoulder_Press", 3, "8–10", 90), x("Side_Lateral_Raise", 3, "12–15", 60), x("Dumbbell_Flyes", 3, "12", 60), x("Triceps_Pushdown", 3, "10–12", 60)] },
  { slug: "pull-day", name: "Pull Day", emoji: "🫷", level: "intermediate", equipment: "Gym", minutes: 55, difficulty: 2,
    desc: "Back and biceps for a wide, thick upper body.",
    items: [x("Pullups", 4, "6–10", 120), x("Bent_Over_Barbell_Row", 4, "8", 120), x("Wide-Grip_Lat_Pulldown", 3, "10–12", 90), x("Seated_Cable_Rows", 3, "10–12", 90), x("Face_Pull", 3, "15", 60), x("Barbell_Curl", 3, "10", 60), x("Hammer_Curls", 2, "12", 60)] },
  { slug: "leg-day", name: "Leg Day", emoji: "🦵", level: "intermediate", equipment: "Gym", minutes: 60, difficulty: 3,
    desc: "Quads, hamstrings, glutes and calves.",
    items: [x("Barbell_Full_Squat", 4, "5–8", 180), x("Romanian_Deadlift", 3, "8–10", 120), x("Leg_Press", 3, "10–12", 120), x("Lying_Leg_Curls", 3, "12", 60), x("Leg_Extensions", 3, "12–15", 60), x("Standing_Calf_Raises", 4, "12–15", 60)] },
  { slug: "dumbbell-only", name: "Dumbbell Only", emoji: "🏋️", level: "beginner", equipment: "Dumbbells", minutes: 40, difficulty: 1,
    desc: "Full-body strength with just a pair of dumbbells.",
    items: [x("Goblet_Squat", 3, "10–12", 90), x("Dumbbell_Bench_Press", 3, "8–12", 90), x("Bent_Over_Two-Dumbbell_Row", 3, "10", 90), x("Dumbbell_Lunges", 3, "10 / leg", 90), x("Dumbbell_Shoulder_Press", 3, "10", 60), x("Dumbbell_Bicep_Curl", 2, "12", 60), x("Standing_Dumbbell_Triceps_Extension", 2, "12", 60)] },
  { slug: "glute-builder", name: "Glute Builder", emoji: "🍑", level: "intermediate", equipment: "Gym", minutes: 45, difficulty: 2,
    desc: "Hip-dominant work for stronger, rounder glutes.",
    items: [x("Barbell_Hip_Thrust", 4, "8–12", 120), x("Romanian_Deadlift", 3, "10", 120), x("Dumbbell_Step_Ups", 3, "10 / leg", 90), x("Glute_Kickback", 3, "15 / leg", 60), x("Butt_Lift_Bridge", 2, "20", 45)] },
  { slug: "core-crusher", name: "Core Crusher", emoji: "🎯", level: "beginner", equipment: "Mostly bodyweight", minutes: 20, difficulty: 1,
    desc: "Abs, obliques and anti-rotation strength.",
    items: [x("Plank", 3, "45 s", 30), x("Crunches", 3, "20", 30), x("Russian_Twist", 3, "20", 30), x("Dead_Bug", 3, "10 / side", 30), x("Air_Bike", 3, "20", 30), x("Side_Bridge", 2, "30 s / side", 30)] },
  { slug: "hiit-burn", name: "HIIT Burn", emoji: "🔥", level: "intermediate", equipment: "No equipment", minutes: 20, difficulty: 3,
    desc: "Fast-paced conditioning circuit — keep rests short.",
    items: [x("Star_Jump", 4, "30 s", 20), x("Mountain_Climbers", 4, "30 s", 20), x("Freehand_Jump_Squat", 4, "12", 20), x("Pushups", 4, "10", 20), x("Inchworm", 3, "6", 30)] },
  { slug: "mobility-flow", name: "Mobility Flow", emoji: "🧘", level: "beginner", equipment: "None", minutes: 15, difficulty: 1,
    desc: "Recovery stretches for hips, hamstrings and spine.",
    items: [x("Cat_Stretch", 2, "30 s", 10), x("Childs_Pose", 2, "30 s", 10), x("Hamstring_Stretch", 2, "30 s / leg", 10), x("Kneeling_Hip_Flexor", 2, "30 s / side", 10), x("All_Fours_Quad_Stretch", 2, "30 s / side", 10)] },
];
