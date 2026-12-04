import { PageHero } from "@/components/volta";
import HistoryView from "./HistoryView";
export const metadata = { title: "Workout log" };
export default function HistoryPage() {
  return (
    <div>
      <PageHero kicker="Training history" title={["Workout", "log"]} sub="Every session you finish, with sets, reps and weights, so you know what to beat next time." />
      <HistoryView />
    </div>
  );
}
