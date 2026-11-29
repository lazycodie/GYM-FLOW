"use client";
import { useCallback, useEffect, useState } from "react";

const EVT = "gymflow-storage";

/** Older saves stored one `image` per plan item; upgrade them to `frames`. */
function migrate(v: unknown): unknown {
  const fix = (it: Record<string, unknown>) =>
    it && !Array.isArray(it.frames) && typeof it.image === "string"
      ? { ...it, frames: [it.image, (it.image as string).replace(/0\.jpg$/, "1.jpg")] }
      : it;
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === "object" ? fix(x as Record<string, unknown>) : x));
  if (v && typeof v === "object" && Array.isArray((v as { items?: unknown }).items))
    return { ...(v as object), items: ((v as { items: Record<string, unknown>[] }).items).map(fix) };
  return v;
}

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (migrate(JSON.parse(v)) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** localStorage-backed state, synced across components and tabs. */
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(read(key, fallback));
    setReady(true);
    const sync = (e: Event) => {
      const k = (e as CustomEvent).detail ?? (e as StorageEvent).key;
      if (k === key) setValue(read(key, fallback));
    };
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback);
      const val = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch {}
      setValue(val);
      window.dispatchEvent(new CustomEvent(EVT, { detail: key }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, update, ready] as const;
}

export interface LoggedSet {
  reps: number;
  weight: number;
}
export interface WorkoutLog {
  id: string;
  date: string;
  name: string;
  durationSec: number;
  exercises: { id: string; name: string; sets: LoggedSet[] }[];
}

export const useFavorites = () => useStored<string[]>("gf-favorites", []);
export const useUserVideos = () =>
  useStored<Record<string, { youtubeId: string; title: string }[]>>("gf-user-videos", {});
export const useHistory = () => useStored<WorkoutLog[]>("gf-history", []);
export const useActiveWorkout = () =>
  useStored<{ name: string; items: PlanItem[] } | null>("gf-active-workout", null);

export interface PlanItem {
  id: string;
  name: string;
  /** [start, end] pose images (line-art drawing preferred). */
  frames: string[];
  sets: number;
  reps: string;
  restSec: number;
}

export const useDraft = () => useStored<PlanItem[]>("gf-draft", []);
