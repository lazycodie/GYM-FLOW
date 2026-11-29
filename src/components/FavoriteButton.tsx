"use client";
import { useFavorites } from "@/lib/storage";

export default function FavoriteButton({ id, small = false }: { id: string; small?: boolean }) {
  const [favs, setFavs] = useFavorites();
  const on = favs.includes(id);
  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFavs((f) => (on ? f.filter((x) => x !== id) : [...f, id])); }}
      aria-label={on ? "Remove from saved" : "Save exercise"}
      className={small
        ? `grid h-8 w-8 place-items-center rounded-full bg-black/60 text-base ${on ? "text-hot" : "text-white/80 hover:text-white"}`
        : `btn-ghost ${on ? "text-hot" : ""}`}>
      {on ? "♥" : "♡"}{!small && (on ? " Saved" : " Save")}
    </button>
  );
}
