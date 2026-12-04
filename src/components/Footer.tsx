import Link from "next/link";

/** Closing cobalt call-to-action plus the minimal site footer. */
export default function Footer() {
  return (
    <footer className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(60%_90%_at_85%_10%,#4a66ff,transparent_60%),linear-gradient(160deg,#1f3ff0,#0b1d9e)] p-6 text-white sm:p-10 print:hidden">
        <div aria-hidden className="absolute inset-0 opacity-[.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:64px_64px]" />
        <div className="relative grid items-end gap-8 lg:grid-cols-[1.5fr_1fr]">
          <h2 className="font-display text-[15vw] uppercase leading-[0.82] tracking-[-0.06em] sm:text-8xl lg:text-[8.5rem]">Your first<br />workout<br /><span className="text-white/55">is free.</span></h2>
          <div>
            <p className="mb-4 max-w-sm text-sm text-white/80">Every exercise, workout and handbook page is free. Search an exercise and start in seconds. No sign-up.</p>
            <form action="/exercises" className="flex gap-2 rounded-full bg-white/10 p-1.5 ring-1 ring-white/20 backdrop-blur">
              <input name="q" placeholder="Search an exercise…" aria-label="Search exercises"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/50 focus:outline-none" />
              <button className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-fg transition hover:bg-fg hover:text-white">Search</button>
            </form>
          </div>
        </div>
      </section>
      <div className="mt-10 grid gap-8 text-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-1.5 font-display text-xl">Gym<span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-accent" />flow</Link>
          <p className="mt-2 max-w-xs text-muted">The free training handbook for people who show up. Beginner to advanced.</p>
        </div>
        <FooterCol title="Explore" links={[["/", "Muscle map"], ["/exercises", "Exercises"], ["/programs", "Workouts"]]} />
        <FooterCol title="Train" links={[["/handbook", "Handbook"], ["/generator", "Workout builder"], ["/history", "Workout log"], ["/favorites", "Saved"]]} />
        <FooterCol title="Levels" links={[["/handbook#beginner", "Beginner"], ["/handbook#intermediate", "Intermediate"], ["/handbook#advanced", "Advanced"]]} />
      </div>
      <p className="mt-10 border-t border-line pt-6 text-[11px] leading-relaxed text-muted">
        Exercise data &amp; photos: <a className="underline" href="https://github.com/yuhonas/free-exercise-db">free-exercise-db</a> (public domain) ·
        Colour illustrations &amp; muscle close-ups: exercise data by <a className="underline" href="https://repdb.co" rel="nofollow">RepDB (repdb.co)</a> ·
        Line drawings: <a className="underline" href="https://github.com/everkinetic/data">Everkinetic</a> (<a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>) ·
        Body map adapted from <a className="underline" href="https://github.com/Vincenius/workout-lol">workout.lol</a> (MIT) ·
        Videos embedded from YouTube creators. Consult a professional before starting a new program.
      </p>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-muted">{title}</p>
      <ul className="space-y-1.5">{links.map(([h, l]) => <li key={h}><Link href={h} className="hover:text-accent">{l}</Link></li>)}</ul>
    </div>
  );
}
