"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Program } from "@/lib/programs";
import { useActiveWorkout, useDraft, type PlanItem } from "@/lib/storage";

type P = Omit<Program, "items"> & { items: PlanItem[] };

export default function ProgramList({ programs }: { programs: P[] }) {
  const router = useRouter();
  const [, setActive] = useActiveWorkout();
  const [, setDraft] = useDraft();
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {programs.map((p) => (
        <article key={p.slug} className="card flex flex-col p-5">
          <div className="mb-3 flex items-start justify-between">
            <span className="text-4xl">{p.emoji}</span>
            <span className="chip">{p.level}</span>
          </div>
          <h2 className="font-display text-2xl font-bold uppercase">{p.name}</h2>
          <p className="mb-3 text-sm text-muted">{p.desc}</p>
          <p className="mb-4 text-xs text-muted">⏱ ~{p.minutes} min · 🧰 {p.equipment} · {p.items.length} exercises</p>
          <ul className="mb-5 flex-1 space-y-1.5">
            {p.items.map((i) => (
              <li key={i.id} className="flex items-center gap-2 text-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt="" loading="lazy" className="h-8 w-10 rounded bg-white object-contain" />
                <Link href={`/exercises/${i.id}`} className="flex-1 hover:text-accent">{i.name}</Link>
                <span className="text-xs text-muted">{i.sets}×{i.reps}</span>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button className="btn-primary flex-1" onClick={() => { setActive({ name: p.name, items: p.items }); router.push("/workout"); }}>▶ Start</button>
            <button className="btn-ghost" onClick={() => { setDraft(p.items); router.push("/generator"); }}>Customise</button>
          </div>
        </article>
      ))}
    </div>
  );
}
