"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE, LineReveal } from "./motion";

/* Shared building blocks for the studio layout: page heroes, two-tone headings, arrows, carousels. */

export function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`mb-3 text-[11px] font-medium uppercase tracking-[0.18em] ${light ? "text-white/70" : "text-muted"}`}>{children}</p>;
}

/** "Pick A **Plan, Start Today**": first part ink, second part grey. */
export function TwoTone({ a, b, as: Tag = "h2", className = "" }: { a: React.ReactNode; b?: React.ReactNode; as?: "h1" | "h2" | "h3"; className?: string }) {
  return (
    <Tag className={`font-display leading-[0.95] tracking-[-0.045em] ${className}`}>
      {a}{b && <> <span className="text-muted/80">{b}</span></>}
    </Tag>
  );
}

export function Arrow({ dir = "right", onClick, dark = false, label }: { dir?: "left" | "right"; onClick?: () => void; dark?: boolean; label?: string }) {
  return (
    <button onClick={onClick} aria-label={label ?? (dir === "left" ? "Previous" : "Next")}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition active:scale-95 ${dark ? "bg-fg text-white hover:bg-accent" : "border border-fg/15 bg-panel text-fg hover:border-fg/50"}`}>
      <svg viewBox="0 0 24 24" className={`h-4 w-4 ${dir === "left" ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
    </button>
  );
}

/** Cobalt page header used on every inner page. */
export function PageHero({ kicker, title, sub, stats = [], children }: {
  kicker: string; title: [string, string]; sub?: React.ReactNode; stats?: { k: string; v: string }[]; children?: React.ReactNode;
}) {
  return (
    <section className="relative -mx-4 mb-10 overflow-hidden bg-[radial-gradient(70%_90%_at_80%_0%,#4a66ff_0%,transparent_60%),linear-gradient(160deg,#1f3ff0_0%,#1530d0_55%,#0b1d9e_100%)] px-5 pb-8 pt-7 text-white sm:mx-0 sm:rounded-[2rem] sm:px-10 sm:pb-10">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:64px_64px]" />
      <div className="relative flex flex-wrap items-start justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-white/70">
        <span>{kicker}</span>
        <span className="flex gap-6 sm:gap-10">
          {stats.map((s) => <span key={s.v} className="text-right normal-case tracking-normal"><b className="block font-display text-lg font-medium text-white">{s.k}</b>{s.v}</span>)}
        </span>
      </div>
      <div className="relative mt-10 grid items-end gap-6 sm:mt-16 lg:grid-cols-[1.4fr_1fr]">
        <h1 className="font-display text-[13vw] uppercase leading-[0.85] tracking-[-0.06em] sm:text-7xl lg:text-8xl">
          <LineReveal lines={[title[0], <span key="b" className="text-white/55">{title[1]}</span>]} />
        </h1>
        {sub && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.7, ease: EASE }}
          className="max-w-md text-sm text-white/80 sm:text-base lg:justify-self-end">{sub}</motion.div>}
      </div>
      {children && <div className="relative mt-8">{children}</div>}
    </section>
  );
}

/** Horizontal scroller with arrow buttons (children are the slides). */
export function TourRow({ children, title, text, cta }: { children: React.ReactNode; title: [string, string]; text: string; cta?: { href: string; label: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="card grid gap-6 overflow-hidden p-5 sm:p-8 lg:grid-cols-[0.75fr_2fr] lg:items-end">
      <div>
        <TwoTone a={title[0]} b={title[1]} className="text-4xl sm:text-5xl" />
        <p className="mt-4 max-w-xs text-sm text-muted">{text}</p>
        <div className="mt-6 flex items-center gap-2">
          <Arrow dir="left" onClick={() => go(-1)} />
          <Arrow dark onClick={() => go(1)} />
          {cta && <Link href={cta.href} className="ml-3 text-sm font-medium underline-offset-4 hover:underline">{cta.label} →</Link>}
        </div>
      </div>
      <div ref={ref} className="-mr-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pr-5 [scrollbar-width:none] sm:-mr-8 sm:pr-8 [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </section>
  );
}

export interface ShowcaseItem { id: string; name: string; src: string; muscle: string; level: string }

/** Big two-line statement with a tilted, swipeable exercise card in the middle. */
export function Showcase({ items }: { items: ShowcaseItem[] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const n = items.length;
  const go = (d: number) => { setDir(d); setI((x) => (x + d + n) % n); };
  const it = items[i];
  if (!it) return null;
  return (
    <section className="relative flex min-h-[34rem] flex-col justify-center overflow-hidden py-10 sm:min-h-[40rem]">
      <div className="relative z-0 select-none font-display uppercase leading-[0.82] tracking-[-0.06em]">
        <div className="text-[17vw] lg:text-[11.5rem]">Every <span className="text-muted/70">move,</span></div>
        <div className="text-right text-[17vw] lg:text-[11.5rem]"><span className="text-muted/70">Illus</span>trated</div>
      </div>
      <div className="absolute inset-0 z-10 grid place-items-center">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={it.id} custom={dir}
            initial={{ opacity: 0, x: dir * 160, rotate: dir * 14 }} animate={{ opacity: 1, x: 0, rotate: -6 }} exit={{ opacity: 0, x: dir * -160, rotate: dir * -14 }}
            transition={{ duration: 0.7, ease: EASE }} className="w-[52vw] max-w-[19rem]">
            <Link href={`/exercises/${it.id}`} className="block overflow-hidden rounded-[2rem] bg-[#d8f2fd] shadow-[0_50px_90px_-30px_rgba(12,12,14,.55)] ring-[6px] ring-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.src} alt={it.name} className="aspect-[4/5] w-full object-contain" />
              <div className="flex items-end justify-between gap-2 bg-gradient-to-t from-[#0b1d9e] to-[#1f3ff0] px-5 py-4 text-white">
                <span className="min-w-0"><b className="block truncate font-display text-lg font-medium">{it.name}</b><span className="text-xs capitalize text-white/70">{it.muscle} · {it.level}</span></span>
                <span className="flex gap-1">{items.slice(0, 5).map((_, k) => <span key={k} className={`h-1.5 rounded-full ${k === i % 5 ? "w-4 bg-white" : "w-1.5 bg-white/40"}`} />)}</span>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="relative z-20 mt-6 flex justify-center gap-2 sm:absolute sm:inset-x-0 sm:bottom-6 sm:mt-0 sm:justify-between sm:px-[18%]">
        <Arrow dir="left" onClick={() => go(-1)} />
        <Arrow dark onClick={() => go(1)} />
      </div>
    </section>
  );
}

export interface FocusRow { key: string; label: string; blurb: string; count: number; minutes: number; muscles: string[]; top?: { slug: string; name: string } }

/** Numbered list on the left, cobalt detail card on the right (like a locations finder). */
export function FocusFinder({ rows, art }: { rows: FocusRow[]; art: Record<string, React.ReactNode> }) {
  const [sel, setSel] = useState(0);
  const r = rows[sel];
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr]">
      <ul className="card divide-y divide-line/70 p-2 sm:p-3">
        {rows.map((x, i) => (
          <li key={x.key}>
            <button onClick={() => setSel(i)} onMouseEnter={() => setSel(i)}
              className={`grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-3 rounded-2xl px-3 py-3.5 text-left transition ${sel === i ? "bg-bg" : "hover:bg-bg/60"}`}>
              <span className="text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span><b className="block font-medium">{x.label}</b><span className="text-xs text-muted">{x.blurb}</span></span>
              <span className={`grid h-8 w-8 place-items-center rounded-full text-sm transition ${sel === i ? "bg-fg text-white" : "text-muted"}`}>→</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="wait">
          <motion.div key={r.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: EASE }}
            className="relative min-h-[20rem] flex-1 overflow-hidden rounded-[1.75rem] bg-[radial-gradient(60%_70%_at_70%_30%,#4a66ff,transparent_70%),linear-gradient(160deg,#1f3ff0,#0b1d9e)] p-5 text-white">
            <div aria-hidden className="absolute inset-0 opacity-[.08] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
            <span className="relative rounded-full bg-white/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] backdrop-blur">Focus · {r.label}</span>
            <div className="relative mx-auto mt-2 h-60 max-w-sm">{art[r.key]}</div>
            <Link href={`/programs?focus=${r.key}`} className="absolute bottom-5 right-5 rounded-full bg-white px-4 py-2 text-xs font-medium text-fg transition hover:bg-fg hover:text-white">See workouts →</Link>
          </motion.div>
        </AnimatePresence>
        <div className="card grid grid-cols-3 gap-3 p-5 text-xs text-muted">
          <div className="col-span-3 font-display text-2xl text-fg">GymFlow {r.label}</div>
          <div><span className="block uppercase tracking-widest">Workouts</span><b className="text-sm font-medium text-fg">{r.count} ready-made</b></div>
          <div><span className="block uppercase tracking-widest">Avg time</span><b className="text-sm font-medium text-fg">{r.minutes} min</b></div>
          <div><span className="block uppercase tracking-widest">Start with</span>{r.top ? <Link href={`/programs/${r.top.slug}`} className="text-sm font-medium text-fg hover:underline">{r.top.name}</Link> : "—"}</div>
        </div>
      </div>
    </div>
  );
}

export interface PlanCard { key: string; title: string; tagline: string; perWeek: string; dose: string[]; gym?: { slug: string; name: string }; home?: { slug: string; name: string } }

/** Three plan cards, middle one inverted and tagged most popular, with a gym/home switch. */
export function PlanCards({ plans }: { plans: PlanCard[] }) {
  const [where, setWhere] = useState<"gym" | "home">("gym");
  return (
    <div>
      <div className="mb-6 inline-flex rounded-full border border-line bg-panel p-1 text-sm">
        {(["gym", "home"] as const).map((w) => (
          <button key={w} onClick={() => setWhere(w)} className={`relative rounded-full px-4 py-1.5 font-medium ${where === w ? "text-white" : "text-muted"}`}>
            {where === w && <motion.span layoutId="plan-where" className="absolute inset-0 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">{w === "gym" ? "In the gym" : "At home"}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p, i) => {
          const dark = i === 1;
          const w = where === "gym" ? p.gym : p.home ?? p.gym;
          return (
            <motion.div key={p.key} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: i * 0.08 }}
              className={`relative flex flex-col rounded-[1.75rem] p-6 sm:p-7 ${dark ? "bg-fg text-white md:-my-3 md:py-10" : "border border-line/60 bg-panel"}`}>
              {dark && <span className="absolute right-5 top-5 rounded-full bg-accent px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">Most popular</span>}
              <span className={`text-[11px] uppercase tracking-[0.18em] ${dark ? "text-white/60" : "text-muted"}`}>{p.title}</span>
              <div className="mt-6 flex items-end gap-1 font-display tracking-[-0.05em]">
                <span className="text-6xl leading-none">{p.perWeek}</span><span className={`pb-1 text-sm ${dark ? "text-white/60" : "text-muted"}`}>days / week</span>
              </div>
              <p className={`mt-2 text-sm ${dark ? "text-white/60" : "text-muted"}`}>{p.tagline}</p>
              <ul className={`mt-6 space-y-2.5 border-t pt-6 text-sm ${dark ? "border-white/15" : "border-line"}`}>
                {p.dose.map((d) => <li key={d}>{d}</li>)}
                {w && <li className={dark ? "text-white/60" : "text-muted"}>Start with: <Link href={`/programs/${w.slug}`} className="underline underline-offset-4">{w.name}</Link></li>}
              </ul>
              <Link href={`/handbook#${p.key}`} className={`mt-8 rounded-full py-3 text-center text-sm font-medium transition ${dark ? "bg-white text-fg hover:bg-accent hover:text-white" : "border border-fg/20 hover:bg-fg hover:text-white"}`}>
                Choose {p.title}
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
