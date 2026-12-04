import Link from "next/link";
import Anatomy from "./Anatomy";

export interface PosterItem { id: string; name: string; frames: string[]; sets: number; reps: string; line?: boolean }

/** Darebee-style visual workout card: big title, levels, picture grid with reps, and what it works. */
export default function WorkoutPoster({
  title, subtitle, items, primary, secondary, difficulty = 2, focus, restSec,
}: {
  title: string; subtitle?: string; items: PosterItem[]; primary: string[]; secondary: string[];
  difficulty?: 1 | 2 | 3; focus?: string; restSec?: number;
}) {
  const sets = items[0]?.sets ?? 3;
  return (
    <article className="poster overflow-hidden rounded-3xl bg-white text-neutral-900 shadow-2xl">
      <header className="px-6 pb-4 pt-8 text-center sm:px-10">
        <h2 className="font-display text-5xl font-bold uppercase leading-none tracking-tight sm:text-7xl">{title}</h2>
        <p className="mt-3 text-sm font-bold uppercase tracking-wide">
          GymFlow workout <span className="text-red-600">●</span> {items.length} moves
        </p>
        <p className="mt-1 text-sm font-bold uppercase tracking-wide text-neutral-700">
          Level I <span className="text-neutral-900">{Math.max(1, sets - 1)} sets</span> · Level II <span className="text-neutral-900">{sets} sets</span> · Level III <span className="text-neutral-900">{sets + 1} sets</span>
          {restSec !== undefined && <> · Rest <span className="text-neutral-900">{restSec >= 60 ? `${Math.round(restSec / 60)} min` : `${restSec} s`}</span></>}
        </p>
        {subtitle && <p className="mt-2 text-sm text-neutral-500">{subtitle}</p>}
      </header>

      <ol className="grid grid-cols-2 gap-x-4 gap-y-6 px-4 pb-8 sm:grid-cols-3 sm:px-10">
        {items.map((it) => (
          <li key={it.id} className="group">
            <Link href={`/exercises/${it.id}`} className="block">
              <div className={`relative aspect-square overflow-hidden rounded-xl ${it.line ? "" : "border border-neutral-200"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.frames[0]} alt={it.name} loading="lazy" className={`absolute inset-0 h-full w-full ${it.line ? "object-contain p-1" : it.frames[0]?.includes("exercise-dataset") ? "bg-[#d8f2fd] object-contain" : "object-cover grayscale contrast-125"}`} />
                {it.frames[1] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.frames[1]} alt="" aria-hidden loading="lazy"
                    className={`absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${it.line ? "object-contain p-1" : it.frames[0]?.includes("exercise-dataset") ? "bg-[#d8f2fd] object-contain" : "object-cover grayscale contrast-125"}`} />
                )}
              </div>
              <p className="mt-2 text-center leading-tight">
                <span className="font-display text-2xl font-bold">{it.reps}</span>{" "}
                <span className="text-sm text-neutral-700 group-hover:text-red-600">{it.name}</span>
              </p>
            </Link>
          </li>
        ))}
      </ol>

      <footer className="grid items-center gap-6 border-t border-neutral-200 bg-neutral-100 px-6 py-6 sm:grid-cols-[auto_1fr] sm:px-10">
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 [writing-mode:vertical-rl] rotate-180">What it works</span>
          <div className="h-40 w-48 rounded-xl bg-neutral-900 p-2">
            <Anatomy primary={primary} secondary={secondary} label={`Works ${primary.join(", ")}`} />
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <dt className="mb-1 rounded bg-neutral-400 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">Focus</dt>
            <dd className="font-semibold capitalize">{focus ?? primary.slice(0, 3).join(", ")}</dd>
          </div>
          <div>
            <dt className="mb-1 rounded bg-neutral-400 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">Moves</dt>
            <dd className="font-semibold">{items.length} exercises</dd>
          </div>
          <div>
            <dt className="mb-1 rounded bg-neutral-400 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">Difficulty</dt>
            <dd className="flex justify-center gap-1 pt-1">
              {[1, 2, 3].map((n) => <span key={n} className={`h-4 w-5 ${n <= difficulty ? "bg-neutral-800" : "bg-neutral-300"}`} />)}
            </dd>
          </div>
        </dl>
      </footer>
    </article>
  );
}
