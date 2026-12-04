"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Muscles" },
  { href: "/exercises", label: "Exercises" },
  { href: "/programs", label: "Workouts" },
  { href: "/generator", label: "Builder" },
  { href: "/handbook", label: "Handbook" },
  { href: "/favorites", label: "Saved" },
  { href: "/history", label: "Log" },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/" ? path === "/" || path.startsWith("/muscles") : path.startsWith(h));
  return (
    <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-1.5 font-display text-xl font-semibold" aria-label="GymFlow home">
          Gym<span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-accent" />flow
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-line bg-panel/70 p-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`rounded-full px-3.5 py-1.5 text-sm transition ${active(n.href) ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/programs" className="btn-ghost hidden md:inline-flex">Start training</Link>
          <button className="btn-ghost px-3.5 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        </div>
      </div>
      {open && (
        <nav className="grid gap-1 border-t border-line bg-panel px-4 py-2 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
              className={`rounded-full px-4 py-2 text-sm ${active(n.href) ? "bg-fg text-bg" : "text-muted"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
