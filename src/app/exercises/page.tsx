import ExerciseBrowser from "@/components/ExerciseBrowser";
import { ALL_MUSCLES, allSummaries } from "@/lib/exercises";

export const metadata = { title: "Exercise library" };

export default function LibraryPage() {
  const items = allSummaries();
  return (
    <div>
      <h1 className="mb-2 font-display text-5xl font-bold uppercase">Exercise <span className="text-accent">library</span></h1>
      <p className="mb-6 text-muted">{items.length} exercises with animated demos and step-by-step instructions.</p>
      <ExerciseBrowser items={items} muscles={ALL_MUSCLES} />
    </div>
  );
}
