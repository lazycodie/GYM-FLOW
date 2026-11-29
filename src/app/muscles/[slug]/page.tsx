import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Anatomy from "@/components/Anatomy";
import ExerciseBrowser from "@/components/ExerciseBrowser";
import {
  ALL_MUSCLES, MUSCLE_GROUPS, exercisesForGroup, exercisesForMuscle, groupForMuscle, muscleSlug, slugToMuscle, summarize, titleCase,
} from "@/lib/exercises";

export function generateStaticParams() {
  return [...MUSCLE_GROUPS.map((g) => g.slug), ...ALL_MUSCLES.map(muscleSlug)]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((slug) => ({ slug }));
}

function resolve(slug: string) {
  const group = MUSCLE_GROUPS.find((g) => g.slug === slug);
  if (group) return { title: group.name, group, muscles: group.muscles, initial: "all", list: exercisesForGroup(group) };
  const m = slugToMuscle(slug);
  if (!ALL_MUSCLES.includes(m)) return null;
  const g = groupForMuscle(m)!;
  return { title: titleCase(m), group: g, muscles: g.muscles, initial: m, list: g.muscles.length > 1 ? exercisesForGroup(g) : exercisesForMuscle(m) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = resolve((await params).slug);
  return { title: r ? `${r.title} exercises` : "Not found" };
}

export default async function MusclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) notFound();
  const focus = r.initial === "all" ? r.muscles : [r.initial];

  return (
    <div>
      <nav className="mb-4 text-sm text-muted"><Link href="/" className="hover:text-fg">Muscles</Link> / <span className="text-fg">{r.title}</span></nav>
      <div className="mb-8 grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <h1 className="font-display text-5xl font-bold uppercase">{r.title} <span className="text-accent">exercises</span></h1>
          <p className="mt-3 max-w-2xl text-muted">{r.group.blurb} Filter by equipment and level, hover a card to preview the movement, and open it for the full guide.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {MUSCLE_GROUPS.map((g) => (
              <Link key={g.slug} href={`/muscles/${g.slug}`}
                className={`rounded-full border px-3 py-1 text-xs ${g.slug === r.group.slug ? "border-accent text-accent" : "border-line text-muted hover:text-fg"}`}>{g.name}</Link>
            ))}
          </div>
          <Link href={`/generator?muscles=${encodeURIComponent(focus.join(","))}`} className="btn-primary mt-5">⚡ Generate a {r.title.toLowerCase()} workout</Link>
        </div>
        <div className="card hidden h-56 w-72 p-3 md:block"><Anatomy primary={focus} /></div>
      </div>
      <ExerciseBrowser items={r.list.map(summarize)} muscles={r.muscles} initialMuscle={r.initial} />
    </div>
  );
}
