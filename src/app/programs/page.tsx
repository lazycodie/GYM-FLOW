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
      <header className="mb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">{cards.length} visual workouts · free</p>
        <h1 className="font-display text-5xl font-bold uppercase leading-none">Workout <span className="text-accent">library</span></h1>
        <p className="mt-3 max-w-2xl text-muted">
          Pick a focus, filter by equipment, difficulty and time, then open a workout card to see every move, start it with the timer or print it.
        </p>
      </header>
      <Library cards={cards} focuses={FOCUSES.map((f) => ({ ...f }))} types={TYPES.map((t) => ({ ...t }))}
        kits={KITS.map((k) => ({ key: k.key, label: k.label, icon: k.icon }))} />
    </div>
  );
}
