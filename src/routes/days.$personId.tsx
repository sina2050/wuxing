import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DayCalendar } from "@/components/day-calendar";
import { useClientNow } from "@/components/now-card";
import { PageHeader } from "@/components/page-header";
import { cityFromBirth, civilParts } from "@/lib/bazi/almanac";
import { calculateChart } from "@/lib/bazi/chart";
import { usePerson } from "@/lib/store";

export const Route = createFileRoute("/days/$personId")({
  component: DaysPage,
});

function DaysPage() {
  const { personId } = Route.useParams();
  const person = usePerson(personId);
  const now = useClientNow();
  const [cursor, setCursor] = useState<{ year: number; month: number; day: number } | null>(null);

  useEffect(() => {
    if (!now || !person || cursor) return;
    const civil = civilParts(cityFromBirth(person.birth).tz, now);
    setCursor({ year: civil.year, month: civil.month, day: civil.day });
  }, [now, person, cursor]);

  const chart = useMemo(() => (person ? calculateChart(person.birth) : null), [person]);

  if (!person || !chart) {
    return (
      <article className="flex flex-col gap-4">
        <PageHeader kicker="Favourable days" title="Chart not on this device" />
        <Link to="/people" className="inline-flex min-h-12 items-center text-sm font-medium">
          Open people
        </Link>
      </article>
    );
  }

  return (
    <article className="flex flex-col gap-6">
      <PageHeader
        kicker="Favourable days"
        title={person.name}
        lede={`${chart.dayMaster.name} Day Master. Each civil date is read as a day pillar against this chart: useful god, ten god, and whether the branches combine or clash. Green is an easier current, gold is ordinary, red asks you to wait.`}
      />
      {cursor ? (
        <DayCalendar
          chart={chart}
          name={person.name}
          year={cursor.year}
          month={cursor.month}
          initialDay={cursor.day}
          onMonth={(year, month) => setCursor({ year, month, day: 1 })}
        />
      ) : (
        <p className="text-sm text-muted">Reading the month…</p>
      )}
      <p className="text-xs leading-relaxed text-subtle">
        Saved on this device only. For entertainment and educational purposes only.
      </p>
      <Link
        to="/chart/$personId"
        params={{ personId: person.id }}
        className="no-print inline-flex min-h-12 items-center text-sm font-medium underline-offset-2 hover:underline"
      >
        Open the chart
      </Link>
    </article>
  );
}
