import { PageHero } from "@/components/volta";
import ExerciseBrowser from "@/components/ExerciseBrowser";
import { ALL_MUSCLES, allSummaries } from "@/lib/exercises";

export const metadata = { title: "Exercise library" };

export default function LibraryPage() {
  const items = allSummaries();
  return (
    <div>
      <PageHero kicker="Exercise library" title={["Every", "exercise"]} stats={[{ k: String(items.length), v: "exercises" }, { k: String(ALL_MUSCLES.length), v: "muscles" }]}
        sub={<>{items.length} exercises with colour animations, muscle close-ups, step-by-step pictures and video. Search or filter by muscle, equipment and level.</>} />
      <ExerciseBrowser items={items} muscles={ALL_MUSCLES} />
    </div>
  );
}
