import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { useHydrated } from "@/lib/hydrate";
import { usePeople } from "@/lib/store";

export const Route = createFileRoute("/days/")({
  component: DaysIndex,
});

function DaysIndex() {
  const hydrated = useHydrated();
  const people = usePeople((s) => s.people);

  if (!hydrated) {
    return <p className="text-sm text-muted">Reading the calendar…</p>;
  }

  const person = people[0];
  if (person) {
    return <Navigate to="/days/$personId" params={{ personId: person.id }} replace />;
  }

  return (
    <article className="flex flex-col gap-4">
      <PageHeader
        kicker="Favourable days"
        title="Add a person first"
        lede="The calendar is read against a chart saved on this device. Add someone, then the month will show which days are easier, ordinary, or better left quiet."
      />
      <Link
        to="/cast"
        search={{ me: true, relation: "self" }}
        className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
      >
        Add a person
      </Link>
      <p className="text-xs leading-relaxed text-subtle">For entertainment and educational purposes only.</p>
    </article>
  );
}
