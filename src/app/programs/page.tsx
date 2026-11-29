import Link from "next/link";
import { allPrograms } from "@/lib/programData";

export const metadata = { title: "Programs" };

export default function ProgramsPage() {
  const programs = allPrograms();
  return (
    <div>
      <h1 className="mb-2 font-display text-5xl font-bold uppercase">Visual <span className="text-accent">workouts</span></h1>
      <p className="mb-8 text-muted">Picture-first workout cards. Open one to see every move, then start it or print the poster.</p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {programs.map((p) => (
          <Link key={p.slug} href={`/programs/${p.slug}`} className="group overflow-hidden rounded-3xl bg-white text-neutral-900 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-accent/10">
            <div className="px-5 pt-5 text-center">
              <h2 className="font-display text-4xl font-bold uppercase leading-none">{p.name}</h2>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-neutral-500">
                {p.items.length} moves · ~{p.minutes} min · {p.equipment}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 p-4">
              {p.items.slice(0, 6).map((i) => (
                <figure key={i.id} className="text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.frames[0]} alt={i.name} loading="lazy" className={`aspect-square w-full ${i.line ? "object-contain" : "rounded-lg object-cover grayscale contrast-125"}`} />
                  <figcaption className="mt-1 text-[10px] leading-tight text-neutral-600"><b className="text-neutral-900">{i.reps}</b> {i.name}</figcaption>
                </figure>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-100 px-5 py-3 text-sm">
              <span className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-neutral-500">Difficulty</span>
                {[1, 2, 3].map((n) => <span key={n} className={`h-3 w-4 ${n <= p.difficulty ? "bg-neutral-800" : "bg-neutral-300"}`} />)}
              </span>
              <span className="font-semibold text-red-600 group-hover:underline">Open →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
