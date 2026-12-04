"use client";
import { animate, motion, MotionConfig, useInView, useMotionValue, useScroll, useSpring, useTransform, type HTMLMotionProps } from "framer-motion";
import { useEffect, useRef } from "react";

/* Shared motion language: soft "expo-out" easing, short distances, never bouncy on content. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Respects the visitor's "reduce motion" setting everywhere. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.6, ease: EASE }}>{children}</MotionConfig>;
}

/** Fades and lifts content in the first time it scrolls into view. */
export function Reveal({ children, delay = 0, y = 24, className, ...rest }: { delay?: number; y?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.7, ease: EASE, delay }} {...rest}>
      {children}
    </motion.div>
  );
}

/** Container whose direct <StaggerItem> children animate in one after another. */
export function Stagger({ children, className, gap = 0.07, delay = 0, ...rest }: { gap?: number; delay?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }} {...rest}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, y = 22, ...rest }: { y?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div className={className} {...rest}
      variants={{ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>
      {children}
    </motion.div>
  );
}

/** Headline that rises in line by line (pass lines as an array). */
export function LineReveal({ lines, className, delay = 0 }: { lines: React.ReactNode[]; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.09 }}>{l}</motion.span>
        </span>
      ))}
    </span>
  );
}

/** Number that counts up when it comes into view. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const v = useMotionValue(0);
  const text = useTransform(v, (n) => Math.round(n).toLocaleString("en-US"));
  useEffect(() => {
    if (!inView) return;
    const c = animate(v, to, { duration: 1.4, ease: EASE });
    return () => c.stop();
  }, [inView, to, v]);
  return <motion.span ref={ref} className={className}>{text}</motion.span>;
}

/** Gentle idle float for hero art. */
export function Float({ children, className, amount = 10, duration = 6 }: { children: React.ReactNode; className?: string; amount?: number; duration?: number }) {
  return (
    <motion.div className={className} animate={{ y: [0, -amount, 0] }} transition={{ duration, ease: "easeInOut", repeat: Infinity }}>
      {children}
    </motion.div>
  );
}

export { motion };

/** motion.div as a named client component, usable from server components. */
export const MotionDiv = motion.div;

/** Thin red bar at the top of the page that fills as you scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-accent" />;
}

/** Endless horizontal ticker. */
export function Marquee({ items, className = "", speed = 40 }: { items: string[]; className?: string; speed?: number }) {
  const row = [...items, ...items];
  return (
    <div className={`overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] ${className}`}>
      <motion.div className="flex w-max gap-8 whitespace-nowrap" animate={{ x: ["0%", "-50%"] }} transition={{ duration: speed, ease: "linear", repeat: Infinity }}>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-8 font-display text-3xl sm:text-5xl">
            <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--muted)]" : "text-fg"}>{t}</span>
            <span className="h-2.5 w-2.5 rotate-45 bg-accent" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
