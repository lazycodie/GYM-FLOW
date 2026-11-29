import ProgramList from "./ProgramList";
import { PROGRAMS } from "@/lib/programs";
import { getExercise, imageUrl } from "@/lib/exercises";

export const metadata = { title: "Programs" };

export default function ProgramsPage() {
  const programs = PROGRAMS.map((p) => ({
    ...p,
    items: p.items.flatMap((i) => {
      const e = getExercise(i.id);
      return e ? [{ id: e.id, name: e.name, image: imageUrl(e.images[0]), sets: i.sets, reps: i.reps, restSec: i.rest }] : [];
    }),
  }));
  return (
    <div>
      <h1 className="mb-2 font-display text-5xl font-bold uppercase">Ready-made <span className="text-accent">programs</span></h1>
      <p className="mb-8 text-muted">Proven session templates. Start one instantly or load it into the builder to customise.</p>
      <ProgramList programs={programs} />
    </div>
  );
}
