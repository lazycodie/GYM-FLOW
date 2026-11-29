/**
 * Curated YouTube form tutorials (researched via web search).
 * Key = exercise id from free-exercise-db. Users can attach their own
 * videos for any exercise in the app; those are stored in localStorage.
 */
export interface VideoRef {
  youtubeId: string;
  title: string;
}

export const CURATED_VIDEOS: Record<string, VideoRef[]> = {
  "Barbell_Bench_Press_-_Medium_Grip": [
    { youtubeId: "XFKZ6Yw8XbE", title: "Beginner's Guide to the Bench Press" },
    { youtubeId: "xFMElpKwhfs", title: "How To Do The Flat Barbell Bench Press Correctly" },
  ],
  Incline_Dumbbell_Press: [
    { youtubeId: "bf93PZWLeF8", title: "Incline Dumbbell Bench Press Tutorial" },
    { youtubeId: "sh5ZsRpEZCw", title: "How to Do the Incline Dumbbell Bench Press" },
  ],
  Incline_Dumbbell_Bench_With_Palms_Facing_In: [
    { youtubeId: "SMO17ItT5Wc", title: "Incline Dumbbell Bench Press – Neutral Grip" },
  ],
  Barbell_Full_Squat: [
    { youtubeId: "QLbMsabhBqY", title: "Barbell Back Squat Tutorial for Beginners" },
    { youtubeId: "irA7MTz96ho", title: "Beginner's Guide to Back Squats" },
  ],
  Barbell_Deadlift: [
    { youtubeId: "8luF-t9o1AM", title: "How to Deadlift (Best Setup) in Five Easy Steps" },
    { youtubeId: "ntr64W6ZWB0", title: "Beginner's Guide to Deadlifts" },
  ],
  Pullups: [
    { youtubeId: "TMnxKjdYcME", title: "How To Do A Pull Up: Correct Form & Technique" },
    { youtubeId: "ui5rcJx-_hY", title: "Proper Pull Up: Form, Common Errors & Fixes" },
  ],
  Pushups: [
    { youtubeId: "WDIpL0pjun0", title: "How to do a Push-Up (NASM)" },
    { youtubeId: "mECzqUIDWfU", title: "How to do a proper push-up" },
  ],
  Dumbbell_Shoulder_Press: [
    { youtubeId: "qEwKCR5JCog", title: "How To: Dumbbell Shoulder Press" },
  ],
  Barbell_Curl: [{ youtubeId: "9BpYNH4nb_Q", title: "How to Do Barbell Curls" }],
  Romanian_Deadlift: [
    { youtubeId: "yjqRj72AuaE", title: "How to Do a Romanian Deadlift (RDL)" },
    { youtubeId: "3Nz1leoUjTk", title: "Romanian Deadlift Proper Form with Coach Lindsey" },
  ],
  Bent_Over_Barbell_Row: [{ youtubeId: "vT2GjY_Umpw", title: "How To: Bent Over Barbell Row" }],
  "Wide-Grip_Lat_Pulldown": [
    { youtubeId: "rpkWBC1gCcE", title: "Beginner's Guide: Lat Pull-Down" },
  ],
  Plank: [{ youtubeId: "BQu26ABuVS0", title: "How to Plank Properly for Beginners" }],
  Barbell_Hip_Thrust: [{ youtubeId: "Zp26q4BY5HE", title: "How To Do a Barbell Hip Thrust" }],
  Side_Lateral_Raise: [{ youtubeId: "Y29xKcze8Ik", title: "How to Perform Dumbbell Lateral Raise" }],
  Triceps_Pushdown: [{ youtubeId: "ChbWX35gD44", title: "Cable Triceps Pushdown Tutorial" }],
  "Triceps_Pushdown_-_Rope_Attachment": [
    { youtubeId: "vPeQu_L-1n0", title: "Tricep Pushdowns with a Rope (Step-by-Step)" },
  ],
  Goblet_Squat: [{ youtubeId: "6mf0oa2GGUc", title: "Goblet Squat Tutorial – Proper Form" }],
  Dumbbell_Lunges: [{ youtubeId: "K5NhC44yuR8", title: "How to Do Dumbbell Lunges" }],
};

export const youtubeSearchUrl = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(name + " exercise proper form tutorial")}`;

export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1, 12) || null;
    const v = u.searchParams.get("v");
    if (v) return v.slice(0, 11);
    const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/);
    return m ? m[2] : null;
  } catch {
    return null;
  }
}
