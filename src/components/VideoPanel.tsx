"use client";
import { useState } from "react";
import { CURATED_VIDEOS, parseYouTubeId, youtubeSearchUrl } from "@/data/videos";
import { useUserVideos } from "@/lib/storage";

export default function VideoPanel({ id, name }: { id: string; name: string }) {
  const [userVideos, setUserVideos] = useUserVideos();
  const curated = CURATED_VIDEOS[id] ?? [];
  const mine = userVideos[id] ?? [];
  const all = [...curated.map((v) => ({ ...v, mine: false })), ...mine.map((v) => ({ ...v, mine: true }))];
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [err, setErr] = useState("");
  const current = all[Math.min(idx, all.length - 1)];

  const add = () => {
    const yt = parseYouTubeId(input);
    if (!yt) return setErr("Paste a valid YouTube link (watch, youtu.be or shorts).");
    setUserVideos((prev) => ({ ...prev, [id]: [...(prev[id] ?? []), { youtubeId: yt, title: "My video" }] }));
    setInput(""); setErr(""); setIdx(all.length);
  };
  const remove = (yt: string) =>
    setUserVideos((prev) => ({ ...prev, [id]: (prev[id] ?? []).filter((v) => v.youtubeId !== yt) }));

  return (
    <div className="space-y-3">
      {current ? (
        <>
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
            <iframe key={current.youtubeId} className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${current.youtubeId}?rel=0&modestbranding=1`}
              title={current.title} loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
          {all.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {all.map((v, i) => (
                <span key={v.youtubeId + i} className="inline-flex items-center">
                  <button onClick={() => setIdx(i)}
                    className={`rounded-lg border px-3 py-1.5 text-left text-xs ${i === idx ? "border-accent text-accent" : "border-line text-muted hover:text-fg"}`}>
                    {v.mine ? "★ " : "▶ "}{v.title}
                  </button>
                  {v.mine && <button onClick={() => remove(v.youtubeId)} className="px-1 text-xs text-muted hover:text-hot" aria-label="Remove video">✕</button>}
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="grid aspect-video place-items-center rounded-2xl border border-dashed border-line bg-panel-2 p-6 text-center">
          <div>
            <p className="mb-3 text-muted">No curated video yet for this exercise.</p>
            <a className="btn-primary" href={youtubeSearchUrl(name)} target="_blank" rel="noreferrer">Find tutorials on YouTube ↗</a>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add your own video: paste a YouTube link…"
          className="flex-1 rounded-xl border border-line bg-panel-2 px-3 py-2 text-sm outline-none focus:border-accent" />
        <button className="btn-ghost" onClick={add}>+ Add video</button>
        {current && <a className="btn-ghost" href={youtubeSearchUrl(name)} target="_blank" rel="noreferrer">More on YouTube ↗</a>}
      </div>
      {err && <p className="text-xs text-hot">{err}</p>}
    </div>
  );
}
