import { createFileRoute, Link } from "@tanstack/react-router";
import { Reading } from "@/components/reading";
import { calculateChart } from "@/lib/bazi/chart";
import { usePerson } from "@/lib/store";

export const Route = createFileRoute("/chart/$personId")({
  component: ChartPage,
});

function ChartPage() {
  const { personId } = Route.useParams();
  const person = usePerson(personId);

  if (!person) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="font-serif text-2xl">Chart not on this device</p>
        <p className="max-w-sm text-sm text-muted">
          Charts are stored locally in this browser.
        </p>
        <Link to="/cast" className="text-sm text-accent hover:underline">
          Cast a new chart
        </Link>
      </div>
    );
  }

  const chart = calculateChart(person.birth);
  return <Reading person={person} chart={chart} />;
}
