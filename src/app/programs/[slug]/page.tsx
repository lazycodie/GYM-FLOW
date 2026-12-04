import Link from "next/link";
import { notFound } from "next/navigation";
import WorkoutPoster from "@/components/WorkoutPoster";
import ProgramActions from "./ProgramActions";
import { LIBRARY } from "@/lib/library";
import { programBySlug } from "@/lib/programData";

export function generateStaticParams() {
  return LIBRARY.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = programBySlug((await params).slug);
  return { title: p ? `${p.name} workout` : "Program" };
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = programBySlug((await params).slug);
  if (!p) notFound();
  const plan = p.items.map((i) => ({ id: i.id, name: i.name, frames: i.frames, sets: i.sets, reps: i.reps, restSec: i.restSec }));
  return (
    <div className="mx-auto max-w-4xl">
      <nav className="mb-5 text-[11px] uppercase tracking-[0.18em] text-muted print:hidden"><Link href="/programs" className="hover:text-fg">Workouts</Link> / <span className="text-fg">{p.name}</span></nav>
      <div className="mb-5 print:hidden"><ProgramActions name={p.name} items={plan} /></div>
      <WorkoutPoster title={p.name} subtitle={p.desc} items={p.items} primary={p.primary} secondary={p.secondary}
        difficulty={p.difficulty} restSec={p.items[0]?.restSec} />
    </div>
  );
}
