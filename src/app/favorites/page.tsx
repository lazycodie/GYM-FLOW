import { PageHero } from "@/components/volta";
import Saved from "./Saved";
import { allSummaries } from "@/lib/exercises";
export const metadata = { title: "Saved exercises" };
export default function FavoritesPage() {
  return (
    <div>
      <PageHero kicker="Your collection" title={["Saved", "exercises"]} sub="The moves you bookmarked, ready to add to a workout." />
      <Saved all={allSummaries()} />
    </div>
  );
}
