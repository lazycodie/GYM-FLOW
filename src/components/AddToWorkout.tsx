"use client";
import Link from "next/link";
import { useDraft } from "@/lib/storage";
import { toPlanItem } from "@/lib/plan";

export default function AddToWorkout(p: { id: string; name: string; image: string; category: string; mechanic: string | null; level: string }) {
  const [draft, setDraft] = useDraft();
  const inPlan = draft.some((d) => d.id === p.id);
  if (inPlan) return <Link href="/generator" className="btn-ghost text-accent">✓ In workout →</Link>;
  return (
    <button className="btn-primary" onClick={() => setDraft((d) => [...d, { ...toPlanItem({ ...p, images: [""] }), image: p.image }])}>
      + Add to workout
    </button>
  );
}
