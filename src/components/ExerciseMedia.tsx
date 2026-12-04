"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import MotionPlayer from "./MotionPlayer";
import ExercisePlate from "./ExercisePlate";
import VideoPanel from "./VideoPanel";
import { CURATED_VIDEOS } from "@/data/videos";

type Tab = "motion" | "guide" | "drawing" | "photo" | "video";

/** SmartWorkout-style media hero: animated line drawing, photo demo and video in one place. */
export default function ExerciseMedia({ id, name, art, drawing, photos, primary, secondary, muscles = [] }: { id: string; name: string; art: string[]; drawing: string[]; photos: string[]; primary: string[]; secondary: string[]; muscles?: { src: string; label: string }[] }) {
  // Looping start ↔ finish animation from the best pictures available (colour art → line art → photos).
  const loop = art.length > 1 ? art : drawing.length > 1 ? drawing : photos;
  const tabs: { key: Tab; label: string }[] = [
    ...(loop.length > 1 ? [{ key: "motion" as Tab, label: "Animation" }] : []),
    { key: "guide" as Tab, label: "Muscle guide" },
    ...(drawing.length && art.length ? [{ key: "drawing" as Tab, label: "Line art" }] : []),
    ...(photos.length ? [{ key: "photo" as Tab, label: "Photo" }] : []),
    { key: "video", label: CURATED_VIDEOS[id] ? "Video" : "Video (add)" },
  ];
  const [tab, setTab] = useState<Tab>(tabs[0].key);
  return (
    <div>
      <div className="-mx-1 mb-3 flex gap-1 overflow-x-auto rounded-full bg-panel-2 p-1 [scrollbar-width:none]" role="tablist">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`relative flex-1 shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${tab === t.key ? "text-white" : "text-muted hover:text-fg"}`}>
            {tab === t.key && <motion.span layoutId="media-tab" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
      {tab === "motion" && (
        <div className="relative">
          {muscles.length > 0 && (
            <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center gap-2 px-12" aria-hidden>
              {muscles.slice(0, 5).map((m, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.src} src={m.src} alt="" title={m.label}
                  className={`h-14 w-14 rounded-lg bg-white object-contain sm:h-16 sm:w-16 ${i === 0 ? "ring-2 ring-accent shadow-[0_0_16px_rgba(255,61,31,.6)]" : "opacity-60"}`} />
              ))}
            </div>
          )}
          <MotionPlayer key="m" images={loop} name={name} line={!art.length && drawing.length > 1} />
        </div>
      )}
      {tab === "guide" && (
        <ExercisePlate name={name} frames={art.length ? art : drawing.length ? drawing : photos} line={!art.length && drawing.length > 0}
          primary={primary} secondary={secondary} />
      )}
      {tab === "drawing" && <MotionPlayer key="d" images={drawing} name={name} line />}
      {tab === "photo" && <MotionPlayer key="p" images={photos} name={name} />}
      {tab === "video" && <VideoPanel id={id} name={name} />}
      </motion.div>
      </AnimatePresence>
    </div>
  );
}
