"use client";
import { useState } from "react";
import MotionPlayer from "./MotionPlayer";
import ExercisePlate from "./ExercisePlate";
import VideoPanel from "./VideoPanel";
import { CURATED_VIDEOS } from "@/data/videos";

type Tab = "guide" | "drawing" | "photo" | "video";

/** SmartWorkout-style media hero: animated line drawing, photo demo and video in one place. */
export default function ExerciseMedia({ id, name, art, drawing, photos, primary, secondary }: { id: string; name: string; art: string[]; drawing: string[]; photos: string[]; primary: string[]; secondary: string[] }) {
  const tabs: { key: Tab; label: string }[] = [
    { key: "guide" as Tab, label: "🎯 Guide" },
    ...(drawing.length ? [{ key: "drawing" as Tab, label: "✏️ Animation" }] : []),
    ...(photos.length ? [{ key: "photo" as Tab, label: "📷 Photo" }] : []),
    { key: "video", label: CURATED_VIDEOS[id] ? "▶ Video" : "▶ Video (add)" },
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
