"use client";
import Icon from "@/components/Icon";
import { useRouter } from "next/navigation";
import { useActiveWorkout, useDraft, type PlanItem } from "@/lib/storage";

export default function ProgramActions({ name, items }: { name: string; items: PlanItem[] }) {
  const router = useRouter();
  const [, setActive] = useActiveWorkout();
  const [, setDraft] = useDraft();
  return (
    <div className="flex flex-wrap gap-2">
      <button className="btn-primary px-6 py-3 text-base" onClick={() => { setActive({ name, items }); router.push("/workout"); }}>▶ Start workout</button>
      <button className="btn-ghost" onClick={() => { setDraft(items); router.push("/generator?step=3"); }}><Icon name="edit" /> Customise</button>
      <button className="btn-ghost" onClick={() => window.print()}><Icon name="printer" /> Print poster</button>
    </div>
  );
}
