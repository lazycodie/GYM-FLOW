"use client";
import Link from "next/link";
import ExerciseCard from "@/components/ExerciseCard";
import type { ExerciseSummary } from "@/lib/meta";
import { useDraft, useFavorites } from "@/lib/storage";
import { toPlanItem } from "@/lib/plan";

export default function Saved({ all }: { all: ExerciseSummary[] }) {
  const [favs, , ready] = useFavorites();
  const [, setDraft] = useDraft();
  if (!ready) return null;
  const list = favs.map((id) => all.find((e) => e.id === id)).filter(Boolean) as ExerciseSummary[];
  if (!list.length)
    return <p className="card p-10 text-center text-muted">Tap ♡ on any exercise to save it here. <Link href="/exercises" className="text-accent underline">Browse the library</Link></p>;
  return (
    <>
      <Link href="/generator" onClick={() => setDraft(list.map((e) => toPlanItem(e)))} className="btn-primary mb-5">⚡ Turn saved into a workout</Link>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {list.map((e) => <ExerciseCard key={e.id} e={e} />)}
      </div>
    </>
  );
}
