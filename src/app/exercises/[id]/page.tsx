import { Reveal } from "@/components/motion";
import Icon from "@/components/Icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Anatomy from "@/components/Anatomy";
import ExerciseCard from "@/components/ExerciseCard";
import ExerciseMedia from "@/components/ExerciseMedia";
import FavoriteButton from "@/components/FavoriteButton";
import StepGuide from "@/components/StepGuide";
import AddToWorkout from "@/components/AddToWorkout";
import EquipmentIcon, { EQUIPMENT_LABEL } from "@/components/EquipmentIcon";
import { programsWith } from "@/lib/programData";
import {
  artUrl, coachingCues, drawingFrames, isLineArt, muscleArtUrl, titleCase, exercises, frames, getExercise, groupForMuscle, imageUrl, muscleSlug, prescription, relatedExercises, summarize,
} from "@/lib/exercises";

export function generateStaticParams() {
  return exercises.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const e = getExercise((await params).id);
  return e ? { title: e.name, description: `How to do ${e.name}: picture-by-picture steps, animation and video. Targets ${e.primaryMuscles.join(", ")}.` } : {};
}

const LEVEL_N = { beginner: 1, intermediate: 2, expert: 3 } as const;

export default async function ExercisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = getExercise(id);
  if (!e) notFound();
  const group = groupForMuscle(e.primaryMuscles[0]);
  const rx = prescription(e);
  const tips = [...(e.tips ?? []), ...coachingCues(e)];
  const related = relatedExercises(e).map(summarize);
  const drawing = drawingFrames(e);
  const photos = e.images.map(imageUrl);
  const stepFrames = frames(e);
  const inPrograms = programsWith(e.id).slice(0, 6);

  return (
    <article>
      <nav className="mb-5 text-[11px] uppercase tracking-[0.18em] text-muted">
        <Link href="/" className="hover:text-fg">Muscles</Link> /{" "}
        {group && <><Link href={`/muscles/${group.slug}`} className="hover:text-fg">{group.name}</Link> / </>}
        <span className="text-fg">{e.name}</span>
      </nav>

      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl leading-[0.92] tracking-[-0.05em] sm:text-7xl">{e.name.split(" ").length > 1 ? <>{e.name.split(" ").slice(0, -1).join(" ")} <span className="text-muted/80">{e.name.split(" ").slice(-1)}</span></> : e.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="chip gap-1 py-0.5 pl-0.5 text-fg"><EquipmentIcon name={e.equipment ?? "other"} className="h-5 w-5" />{EQUIPMENT_LABEL[e.equipment ?? "other"]}</span>
            <span className="chip gap-1 text-fg">
              {[1, 2, 3].map((n) => <span key={n} className={`h-2 w-3 rounded-sm ${n <= LEVEL_N[e.level] ? "bg-accent" : "bg-line"}`} />)}
              <span className="ml-1">{e.level}</span>
            </span>
            <span className="chip text-fg">{e.category}</span>
            {e.mechanic && <span className="chip text-fg">{e.mechanic}</span>}
            {e.force && <span className="chip text-fg">{e.force}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <FavoriteButton id={e.id} />
          <AddToWorkout id={e.id} name={e.name} images={e.images} illus={e.illus} illusFlip={e.illusFlip} art={e.art} category={e.category} mechanic={e.mechanic} />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-4">
          <ExerciseMedia id={e.id} name={e.name} art={(e.art ?? []).map(artUrl)} drawing={drawing} photos={photos} primary={e.primaryMuscles} secondary={e.secondaryMuscles}
            muscles={(e.artMuscles ?? []).map((m) => ({ src: muscleArtUrl(m), label: titleCase(m.replace(/_/g, " ")) }))} />
        </section>

        <aside className="space-y-6">
          <section className="card p-4">
            <h2 className="mb-2 font-display text-xl font-semibold ">Muscles worked</h2>
            {e.artMuscles?.length ? (
              <div className="grid grid-cols-3 gap-2">
                {e.artMuscles.slice(0, 6).map((m, i) => (
                  <figure key={m} className={`overflow-hidden rounded-xl p-1 text-center transition ${i === 0 ? "bg-white ring-2 ring-accent shadow-[0_0_20px_rgba(31,63,240,.35)]" : "bg-white/80 opacity-80"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={muscleArtUrl(m)} alt={titleCase(m.replace(/_/g, " "))} loading="lazy" className="aspect-square w-full object-contain" />
                    <figcaption className="pb-1 text-[11px] font-semibold leading-tight text-[#1d242c]">{titleCase(m.replace(/_/g, " "))}</figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <Anatomy primary={e.primaryMuscles} secondary={e.secondaryMuscles} className="mx-auto max-w-sm" />
            )}
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="mb-1 text-xs uppercase tracking-wider text-muted"><span className="text-hot">■</span> Primary</div>
                <div className="flex flex-wrap gap-1.5">{e.primaryMuscles.map((m) => <Link key={m} href={`/muscles/${muscleSlug(m)}`} className="chip border-hot/50 text-fg hover:border-hot">{m}</Link>)}</div>
              </div>
              {e.secondaryMuscles.length > 0 && (
                <div>
                  <div className="mb-1 text-xs uppercase tracking-wider text-muted"><span className="text-[#ffb199]">■</span> Secondary</div>
                  <div className="flex flex-wrap gap-1.5">{e.secondaryMuscles.map((m) => <Link key={m} href={`/muscles/${muscleSlug(m)}`} className="chip hover:text-fg">{m}</Link>)}</div>
                </div>
              )}
            </div>
          </section>
          <section className="card grid grid-cols-3 gap-2 p-4 text-center">
            {[["layers", "Sets", rx.sets], ["hash", "Reps", rx.reps], ["clock", "Rest", rx.rest]].map(([i, k, v]) => (
              <div key={k} className="rounded-xl bg-panel-2 p-3">
                <Icon name={i} className="mx-auto h-5 w-5 text-muted" />
                <div className="font-display text-lg font-semibold leading-tight text-accent">{v}</div>
                <div className="text-[11px] uppercase tracking-wider text-muted">{k}</div>
              </div>
            ))}
          </section>
        </aside>
      </div>

      <Reveal className="mt-8">
        <h2 className="mb-1 font-display text-4xl tracking-[-0.045em] sm:text-5xl">How to do it, <span className="text-muted/80">step by step</span></h2>
        <p className="mb-4 text-sm text-muted">Follow the pictures. Each card shows the position for that step.</p>
        <StepGuide steps={e.instructions} frames={stepFrames} name={e.name} line={isLineArt(e)} />
      </Reveal>

      <Reveal className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 font-display text-xl font-semibold "><Icon name="bulb" className="mr-1 inline h-5 w-5 text-accent" /> Tips</h2>
          <ul className="space-y-2.5 text-sm">
            {tips.slice(0, 7).map((c) => <li key={c} className="flex gap-2"><span className="text-accent">✓</span><span>{c}</span></li>)}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-display text-xl font-semibold "><Icon name="list" className="mr-1 inline h-5 w-5 text-accent" /> Workouts with this exercise</h2>
          {inPrograms.length ? (
            <div className="flex flex-wrap gap-2">
              {inPrograms.map((p) => <Link key={p.slug} href={`/programs/${p.slug}`} className="btn-ghost">{p.name}</Link>)}
            </div>
          ) : (
            <p className="text-sm text-muted">Not in a ready-made workout yet. Add it to yours with <b className="text-fg">+ Add to workout</b>.</p>
          )}
          <Link href={`/generator?muscles=${encodeURIComponent(e.primaryMuscles.join(","))}`} className="btn-primary mt-4">Build a {e.primaryMuscles[0]} workout</Link>
        </div>
      </Reveal>

      {related.length > 0 && (
        <Reveal className="mt-10">
          <h2 className="mb-4 font-display text-2xl font-semibold ">Recommended alternatives</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((r) => <ExerciseCard key={r.id} e={r} />)}
          </div>
        </Reveal>
      )}
    </article>
  );
}
