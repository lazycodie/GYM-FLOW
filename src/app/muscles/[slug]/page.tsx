import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHero } from "@/components/volta";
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
      <PageHero kicker={`Muscles / ${r.title}`} title={[r.title, "exercises"]} stats={[{ k: String(r.list.length), v: "exercises" }]}
        sub={<>
          {r.group.blurb} Filter by equipment and level, hover a card to preview the movement, and open it for the full guide.
          <Link href={`/generator?muscles=${encodeURIComponent(focus.join(","))}`} className="mt-4 flex w-fit rounded-full bg-white px-5 py-2.5 text-sm font-medium text-fg transition hover:bg-fg hover:text-white">Generate a {r.title.toLowerCase()} workout</Link>
        </>}>
        <div className="flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((g) => (
            <Link key={g.slug} href={`/muscles/${g.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs transition ${g.slug === r.group.slug ? "bg-white text-fg" : "bg-white/10 text-white/80 ring-1 ring-white/20 hover:bg-white/20"}`}>{g.name}</Link>
          ))}
        </div>
      </PageHero>
      <ExerciseBrowser items={r.list.map(summarize)} muscles={r.muscles} initialMuscle={r.initial} />
    </div>
  );
}
