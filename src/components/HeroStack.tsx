"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { EASE } from "./motion";

export interface StackCard { href: string; src: string; name: string; tag: string }

/** Fanned stack of exercise cards that floats over the hero headline and spreads on hover. */
export default function HeroStack({ cards }: { cards: StackCard[] }) {
  const pose = [
    { rotate: -11, x: "-62%", y: 26 },
    { rotate: 0, x: "0%", y: 0 },
    { rotate: 11, x: "62%", y: 26 },
  ];
  return (
    <motion.div className="group relative mx-auto h-[19rem] w-[13rem] sm:h-[25rem] sm:w-[17rem]" initial="hidden" animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 } } }}>
      {cards.slice(0, 3).map((c, i) => (
        <motion.div key={c.href} className="absolute inset-0" style={{ zIndex: i === 1 ? 3 : 1 }}
          variants={{ hidden: { opacity: 0, y: 120, rotate: 0 }, show: { opacity: 1, y: pose[i].y, x: pose[i].x, rotate: pose[i].rotate, transition: { duration: 1.1, ease: EASE } } }}
          whileHover={{ y: pose[i].y - 14, scale: 1.03, transition: { duration: 0.35 } }}>
          <Link href={c.href} className="block h-full overflow-hidden rounded-[1.75rem] border-[6px] border-white bg-[#d8f2fd] shadow-[0_40px_80px_-30px_rgba(0,0,0,.55)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.src} alt={c.name} className="h-[78%] w-full object-contain" fetchPriority={i === 1 ? "high" : "auto"} />
            <div className="flex h-[22%] flex-col justify-center bg-white px-4">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#1f3ff0]">{c.tag}</span>
              <span className="truncate text-sm font-semibold text-[#0c0c0e]">{c.name}</span>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
