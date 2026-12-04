import HistoryView from "./HistoryView";
export const metadata = { title: "Workout log" };
export default function HistoryPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-5xl font-semibold ">Workout <span className="text-accent">log</span></h1>
      <HistoryView />
    </div>
  );
}
