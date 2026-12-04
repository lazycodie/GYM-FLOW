"use client";
import Link from "next/link";
import { useDraft } from "@/lib/storage";
import { toPlanItem } from "@/lib/plan";

export default function AddToWorkout(p: { id: string; name: string; images: string[]; illus?: string; illusFlip?: boolean; art?: string[]; category: string; mechanic: string | null }) {
  const [draft, setDraft] = useDraft();
  if (draft.some((d) => d.id === p.id)) return <Link href="/generator?step=3" className="btn-ghost text-accent">✓ In workout →</Link>;
  return <button className="btn-primary" onClick={() => setDraft((d) => [...d, toPlanItem(p)])}>+ Add to workout</button>;
}
