import Saved from "./Saved";
import { allSummaries } from "@/lib/exercises";
export const metadata = { title: "Saved exercises" };
export default function FavoritesPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-5xl font-semibold ">Saved <span className="text-accent">exercises</span></h1>
      <Saved all={allSummaries()} />
    </div>
  );
}
