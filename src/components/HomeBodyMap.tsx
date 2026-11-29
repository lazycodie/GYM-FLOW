"use client";
import { useRouter } from "next/navigation";
import Anatomy from "./Anatomy";
import { muscleSlug } from "@/lib/meta";

export default function HomeBodyMap({ counts }: { counts: Record<string, number> }) {
  const router = useRouter();
  return <Anatomy counts={counts} onSelect={(m) => router.push(`/muscles/${muscleSlug(m)}`)} label="Tap a muscle to see its exercises" />;
}
