import { PageHero } from "@/components/volta";
import { Suspense } from "react";
import Builder from "./Builder";
import { allSummaries } from "@/lib/exercises";

export const metadata = { title: "Workout builder" };

export default function GeneratorPage() {
  return (
    <div>
      <PageHero kicker="Workout builder" title={["Build your", "session"]}
        sub="Pick your goal, target muscles and the equipment you have. We'll build a balanced session. Swap, reorder or tweak anything, then hit start." />
      <Suspense><Builder all={allSummaries()} /></Suspense>
    </div>
  );
}
