import { PageHero } from "@/components/volta";
import Library, { type LibraryCard } from "./Library";
import { allPrograms } from "@/lib/programData";
import { toCard } from "@/lib/cards";
import { FOCUSES, KITS, TYPES } from "@/lib/library";

export const metadata = { title: "Workout library" };

export default function ProgramsPage() {
  const programs = allPrograms();
  const cards: LibraryCard[] = programs.map(toCard);
  return (
    <div>
      <PageHero kicker="Workout library" title={["Visual", "workouts"]} stats={[{ k: String(cards.length), v: "workouts" }, { k: "3", v: "levels" }]}
        sub="Pick a focus, filter by equipment, difficulty and time, then open a workout card to see every move, start it with the timer or print it." />
      <Library cards={cards} focuses={FOCUSES.map((f) => ({ ...f }))} types={TYPES.map((t) => ({ ...t }))}
        kits={KITS.map((k) => ({ key: k.key, label: k.label, icon: k.icon }))} />
    </div>
  );
}
