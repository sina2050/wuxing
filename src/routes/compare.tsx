import { createFileRoute, Link } from "@tanstack/react-router";
import { CompareView, DualPillars } from "@/components/compare-view";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { comparePeople } from "@/lib/bazi/compare";
import { SAMPLE_PARTNER, SAMPLE_SELF } from "@/lib/bazi/samples";
import { relationOf } from "@/lib/bazi/relations";
import type { Person } from "@/lib/bazi/types";
import { useMe, usePeople } from "@/lib/store";
import { useMemo } from "react";

export const Route = createFileRoute("/compare")({ component: ComparePage });

function ComparePage() {
  const people = usePeople((s) => s.people);
  const me = useMe();
  const bId = usePeople((s) => s.compareB);
  const setCompare = usePeople((s) => s.setCompare);

  const others = uniquePeople(
    people.filter((p) => p.id !== me?.id && !p.isMe && p.relation !== "self"),
  );

  if (!me) {
    return (
      <EmptyCompare
        title="Save yourself first"
        body="Compare is you against another life. Cast your chart, then add the person you want to read."
      >
        <Button asChild>
          <Link to="/cast" search={{ me: true, relation: "self" }}>
            Save your chart
          </Link>
        </Button>
      </EmptyCompare>
    );
  }

  if (others.length === 0) {
    return (
      <EmptyCompare
        title="Add someone to read against"
        body="Family, a colleague or boss, a crush. Compare opens from that person — not as its own room."
      >
        <Button asChild>
          <Link to="/people">Open people</Link>
        </Button>
      </EmptyCompare>
    );
  }

  const b = others.find((p) => p.id === bId) ?? others[0]!;
  const result = comparePeople(me, b);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={`${me.name} with ${b.name} · ${relationOf(b.relation).label}`}
        title="Against a life"
        lede="You above, them below on a phone. The prose changes with who they are — family, work, a crush. The percentage is a reading of currents, for entertainment only."
      />

      <label className="no-print flex flex-col gap-1.5">
        <span className="text-[11px] uppercase tracking-[0.16em] text-muted">Against</span>
        <select
          className="h-12 rounded-md bg-surface-2 px-3 text-sm text-fg shadow-[var(--shadow-border)] outline-none focus:ring-2 focus:ring-ring"
          value={b.id}
          onChange={(e) => setCompare("b", e.target.value)}
        >
          {others.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {relationOf(p.relation).label}
            </option>
          ))}
        </select>
      </label>

      <DualPillars result={result} nameA={me.name} nameB={b.name} />
      <CompareView result={result} nameA={me.name} nameB={b.name} seed={`${me.id}:${b.id}:bond`} />
    </div>
  );
}

function uniquePeople(people: Person[]) {
  const seen = new Set<string>();
  return people.filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
}

function EmptyCompare({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader kicker="Compare" title={title} lede={body} />
      {children}
      <WorkedExample />
    </div>
  );
}

function WorkedExample() {
  const result = useMemo(() => comparePeople(SAMPLE_SELF, SAMPLE_PARTNER), []);
  return (
    <section className="flex flex-col gap-4 border-t border-border pt-6">
      <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">
        Worked example · not your chart
      </p>
      <h2 className="font-serif text-2xl tracking-tight">Alex and Elena · family</h2>
      <p className="text-sm leading-relaxed text-muted">
        Two fictional births, read as family. A current between Day Masters — not a promise,
        and not your life. Save yourself, then add a person, to replace this pair.
      </p>
      <DualPillars result={result} nameA="Alex" nameB="Elena" />
      <p className="text-[15px] leading-relaxed">{result.headline}</p>
      <p className="text-sm leading-relaxed text-muted">{result.summary}</p>
      <p className="text-sm leading-relaxed text-muted">{result.yongShen.note}</p>
    </section>
  );
}
