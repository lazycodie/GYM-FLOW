"use client";
import { useState } from "react";
import MotionPlayer from "./MotionPlayer";
import ExercisePlate from "./ExercisePlate";
import VideoPanel from "./VideoPanel";
import { CURATED_VIDEOS } from "@/data/videos";

type Tab = "motion" | "guide" | "drawing" | "photo" | "video";

/** SmartWorkout-style media hero: animated line drawing, photo demo and video in one place. */
export default function ExerciseMedia({ id, name, art, drawing, photos, primary, secondary, muscles = [] }: { id: string; name: string; art: string[]; drawing: string[]; photos: string[]; primary: string[]; secondary: string[]; muscles?: { src: string; label: string }[] }) {
  // Looping start ↔ finish animation from the best pictures available (colour art → line art → photos).
  const motion = art.length > 1 ? art : drawing.length > 1 ? drawing : photos;
  const tabs: { key: Tab; label: string }[] = [
    ...(motion.length > 1 ? [{ key: "motion" as Tab, label: "Animation" }] : []),
    { key: "guide" as Tab, label: "Muscle guide" },
    ...(drawing.length && art.length ? [{ key: "drawing" as Tab, label: "Line art" }] : []),
    ...(photos.length ? [{ key: "photo" as Tab, label: "Photo" }] : []),
    { key: "video", label: CURATED_VIDEOS[id] ? "Video" : "Video (add)" },
  ];
  const [tab, setTab] = useState<Tab>(tabs[0].key);
  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-xl bg-panel-2 p-1" role="tablist">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === t.key ? "bg-accent text-accent-ink" : "text-muted hover:text-fg"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "motion" && (
        <div className="relative">
          {muscles.length > 0 && (
            <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center gap-2 px-12" aria-hidden>
              {muscles.slice(0, 5).map((m, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.src} src={m.src} alt="" title={m.label}
                  className={`h-14 w-14 rounded-lg bg-white object-contain sm:h-16 sm:w-16 ${i === 0 ? "ring-2 ring-fuchsia-400 shadow-[0_0_18px_rgba(217,70,239,.8)]" : "opacity-60"}`} />
              ))}
            </div>
          )}
          <MotionPlayer key="m" images={motion} name={name} line={!art.length && drawing.length > 1} />
        </div>
      )}
      {tab === "guide" && (
        <ExercisePlate name={name} frames={art.length ? art : drawing.length ? drawing : photos} line={!art.length && drawing.length > 0}
          primary={primary} secondary={secondary} />
      )}
      {tab === "drawing" && <MotionPlayer key="d" images={drawing} name={name} line />}
      {tab === "photo" && <MotionPlayer key="p" images={photos} name={name} />}
      {tab === "video" && <VideoPanel id={id} name={name} />}
    </div>
  );
}
