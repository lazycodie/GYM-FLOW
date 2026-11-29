import { Suspense } from "react";
import Builder from "./Builder";
import { allSummaries } from "@/lib/exercises";

export const metadata = { title: "Workout builder" };

export default function GeneratorPage() {
  return (
    <div>
      <h1 className="mb-2 font-display text-5xl font-bold uppercase">Workout <span className="text-accent">builder</span></h1>
      <p className="mb-8 text-muted">Pick your goal, target muscles and the equipment you have — we&apos;ll build a balanced session. Swap, reorder or tweak anything, then hit start.</p>
      <Suspense><Builder all={allSummaries()} /></Suspense>
    </div>
  );
}
