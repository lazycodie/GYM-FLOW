import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BodyMap from "@/components/BodyMap";
import ExerciseCard from "@/components/ExerciseCard";
import FavoriteButton from "@/components/FavoriteButton";
import MotionPlayer from "@/components/MotionPlayer";
import StepGuide from "@/components/StepGuide";
import VideoPanel from "@/components/VideoPanel";
import AddToWorkout from "@/components/AddToWorkout";
import {
  coachingCues, exercises, getExercise, groupForMuscle, imageUrl, muscleSlug, prescription, relatedExercises, summarize,
} from "@/lib/exercises";

export function generateStaticParams() {
  return exercises.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const e = getExercise((await params).id);
  return e ? { title: e.name, description: `How to do ${e.name}: step-by-step instructions, animation and video. Targets ${e.primaryMuscles.join(", ")}.` } : {};
}

export default async function ExercisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = getExercise(id);
  if (!e) notFound();
  const group = groupForMuscle(e.primaryMuscles[0]);
  const rx = prescription(e);
  const cues = coachingCues(e);
  const related = relatedExercises(e).map(summarize);

  const facts: [string, string | null][] = [
    ["Level", e.level], ["Equipment", e.equipment ?? "none"], ["Type", e.category],
    ["Mechanic", e.mechanic], ["Force", e.force],
  ];

  return (
    <article>
      <nav className="mb-4 text-sm text-muted">
        <Link href="/" className="hover:text-fg">Muscles</Link> /{" "}
        {group && <><Link href={`/muscles/${group.slug}`} className="hover:text-fg">{group.name}</Link> / </>}
        <span className="text-fg">{e.name}</span>
      </nav>

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">{e.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {facts.filter(([, v]) => v).map(([k, v]) => <span key={k} className="chip"><span className="mr-1 text-muted/60">{k}:</span><span className="text-fg">{v}</span></span>)}
          </div>
        </div>
        <div className="flex gap-2">
          <FavoriteButton id={e.id} />
          <AddToWorkout id={e.id} name={e.name} image={imageUrl(e.images[0])} category={e.category} mechanic={e.mechanic} level={e.level} />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <section className="card p-4">
            <h2 className="mb-3 font-display text-xl font-bold uppercase">Movement animation</h2>
            <MotionPlayer images={e.images.map(imageUrl)} name={e.name} />
          </section>
          <section className="card p-4">
            <h2 className="mb-3 font-display text-xl font-bold uppercase">Video tutorial</h2>
            <VideoPanel id={e.id} name={e.name} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-4">
            <h2 className="mb-3 font-display text-xl font-bold uppercase">Step-by-step</h2>
            <StepGuide steps={e.instructions} />
          </section>

          <section className="card p-4">
            <h2 className="mb-3 font-display text-xl font-bold uppercase">Recommended</h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[["Sets", rx.sets], ["Reps", rx.reps], ["Rest", rx.rest]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-panel-2 p-3"><div className="text-xs text-muted">{k}</div><div className="font-display text-lg font-bold text-accent">{v}</div></div>
              ))}
            </div>
          </section>

          <section className="card p-4">
            <h2 className="mb-3 font-display text-xl font-bold uppercase">Muscles worked</h2>
            <div className="grid grid-cols-[auto_1fr] items-center gap-4">
              <BodyMap primary={e.primaryMuscles} secondary={e.secondaryMuscles} interactive={false} size="sm" />
              <div className="space-y-3 text-sm">
                <div>
                  <div className="mb-1 text-xs uppercase tracking-wider text-muted"><span className="text-hot">■</span> Primary</div>
                  <div className="flex flex-wrap gap-1.5">{e.primaryMuscles.map((m) => <Link key={m} href={`/muscles/${muscleSlug(m)}`} className="chip border-hot/40 text-fg hover:border-hot">{m}</Link>)}</div>
                </div>
                {e.secondaryMuscles.length > 0 && (
                  <div>
                    <div className="mb-1 text-xs uppercase tracking-wider text-muted"><span className="text-[#ffb199]">■</span> Secondary</div>
                    <div className="flex flex-wrap gap-1.5">{e.secondaryMuscles.map((m) => <Link key={m} href={`/muscles/${muscleSlug(m)}`} className="chip hover:text-fg">{m}</Link>)}</div>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="card p-4">
            <h2 className="mb-3 font-display text-xl font-bold uppercase">Coaching cues</h2>
            <ul className="space-y-2 text-sm">
              {cues.map((c) => <li key={c} className="flex gap-2"><span className="text-accent">✓</span><span>{c}</span></li>)}
            </ul>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-2xl font-bold uppercase">Alternatives &amp; variations</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((r) => <ExerciseCard key={r.id} e={r} />)}
          </div>
        </section>
      )}
    </article>
  );
}
