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
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-wide">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-ink">G</span>
          GYM<span className="text-accent">FLOW</span>
        </Link>
        <nav className="hidden gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`rounded-lg px-3 py-1.5 text-sm ${active(n.href) ? "bg-panel-2 text-accent" : "text-muted hover:text-fg"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <button className="btn-ghost md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      {open && (
        <nav className="grid gap-1 border-t border-line px-4 py-2 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
              className={`rounded-lg px-3 py-2 text-sm ${active(n.href) ? "bg-panel-2 text-accent" : "text-muted"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
