import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PrintMark, SharePrint } from "@/components/share-print";
import { PageHeader } from "@/components/page-header";
import { bondElement, comparePeople } from "@/lib/bazi/compare";
import { ELEMENT_LABEL } from "@/lib/bazi/constants";
import { relationOf } from "@/lib/bazi/relations";
import type { Person } from "@/lib/bazi/types";
import { poemVerse } from "@/lib/poems";
import { poemForSeed } from "@/lib/poems/affinity";
import { useMe, usePeople } from "@/lib/store";

type Search = { a?: string; b?: string };

export const Route = createFileRoute("/match")({
  validateSearch: (raw: Record<string, unknown>): Search => ({
    a: typeof raw.a === "string" ? raw.a : undefined,
    b: typeof raw.b === "string" ? raw.b : undefined,
  }),
  component: MatchPage,
});

function MatchPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const people = usePeople((s) => s.people);
  const me = useMe();

  const pair = useMemo(() => {
    const first = people.find((p) => p.id === search.a) ?? me ?? people[0];
    const second =
      people.find((p) => p.id === search.b && p.id !== first?.id) ?? people.find((p) => p.id !== first?.id);
    return { first, second };
  }, [people, me, search.a, search.b]);

  function setPair(a: string, b: string) {
    void navigate({ to: "/match", search: { a, b }, replace: true });
  }

  if (!pair.first || !pair.second) {
    return (
      <article className="flex flex-col gap-4">
        <PageHeader
          kicker="Compatibility"
          title="Two charts"
          lede="Pick two people saved on this device. One chart is a climate. Two charts are a current between them."
        />
        <p className="text-sm leading-relaxed text-muted">Add at least two people, including yourself if you like.</p>
        <Link
          to="/people"
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
        >
          Open people
        </Link>
      </article>
    );
  }

  const a = pair.first;
  const b = pair.second;
  const result = comparePeople(a, b);
  const element = bondElement(result);
  const poem = poemForSeed(element, `${a.id}:${b.id}:bond`);
  const verse = poemVerse(poem);
  const lead = verse ? verse.split("\n").slice(0, 4).join("\n") : poem.message;

  return (
    <article className="flex flex-col gap-6">
      <div data-sheet="pickers" className="no-print flex flex-col gap-4">
        <PageHeader
          kicker="Compatibility"
          title="Two charts"
          lede="A percentage from day masters, the generating and controlling cycle, and whether the branches combine or clash. Not a promise."
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PersonSelect
            label="First"
            value={a.id}
            people={people}
            onChange={(id) => setPair(id, id === b.id ? a.id : b.id)}
          />
          <PersonSelect
            label="Second"
            value={b.id}
            people={people}
            onChange={(id) => setPair(id === a.id ? b.id : a.id, id)}
          />
        </div>
      </div>

      <section data-sheet="match" className="flex flex-col gap-5">
        <PrintMark />
        <div className="rounded-xl bg-paper px-5 py-6 text-paper-fg shadow-[var(--shadow-paper)]">
          <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">
            {a.name} and {b.name}
          </p>
          <p className="mt-2 font-serif text-6xl leading-none tracking-tight tabular-nums">{result.score}%</p>
          <h2 className="mt-3 font-serif text-3xl tracking-tight">{result.headline}</h2>
          <p className="mt-3 text-sm leading-relaxed text-paper-muted">
            {a.name} is {result.a.dayMaster.name}. {b.name} is {result.b.dayMaster.name}. The number reads how
            those elements generate or control each other, the year and day branches, and whether either chart
            carries the other's useful god. For entertainment and educational purposes only.
          </p>
        </div>

        <p className="text-[15px] leading-relaxed">{result.summary}</p>
        <p className="text-sm leading-relaxed text-muted">{result.bond.aToB}</p>
        <p className="text-sm leading-relaxed text-muted">{result.bond.bToA}</p>
        <p className="text-sm leading-relaxed text-muted">
          Year branches: {result.zodiac.note}. Day branches: {result.dayBranch.note} {result.yongShen.note}
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <section className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
            <h3 className="font-serif text-2xl tracking-tight">Strengths</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {result.gifts.map((line) => (
                <li key={line} className="text-sm leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
            <h3 className="font-serif text-2xl tracking-tight">Challenges</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {result.friction.map((line) => (
                <li key={line} className="text-sm leading-relaxed text-muted">
                  {line}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="flex flex-col gap-2">
          <h3 className="font-serif text-2xl tracking-tight">A poem for the current</h3>
          <p className="text-sm leading-relaxed text-muted">
            Images that sit with {ELEMENT_LABEL[element]}. A shared weather, not a claim about the poet.
          </p>
          <Link
            to="/poems/$poemId"
            params={{ poemId: poem.id }}
            className="inline-flex min-h-12 flex-col justify-center rounded-md bg-surface-2 px-3 py-2 shadow-[var(--shadow-border)] print:hidden"
          >
            <span className="font-serif text-lg leading-tight">{poem.title}</span>
            <span className="text-sm text-muted">{poem.by}</span>
          </Link>
          <p className="hidden print:block font-serif text-lg leading-tight">
            {poem.title}
            <span className="mt-0.5 block font-sans text-sm">{poem.by}</span>
          </p>
          <p className="whitespace-pre-line font-serif text-lg leading-snug">{lead}</p>
        </section>

        <SharePrint
          sheet="match"
          card={{
            kicker: "Compatibility",
            title: `${result.score}%`,
            subtitle: `${a.name} and ${b.name}`,
            lines: [result.headline, result.gifts[0] ?? result.summary, result.friction[0] ?? ""].filter(Boolean),
          }}
        />
        <p className="text-xs leading-relaxed text-subtle">For entertainment and educational purposes only.</p>
      </section>
    </article>
  );
}

function PersonSelect({
  label,
  value,
  people,
  onChange,
}: {
  label: string;
  value: string;
  people: Person[];
  onChange: (id: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</span>
      <select
        className="h-12 rounded-md bg-surface-2 px-3 text-sm text-fg shadow-[var(--shadow-border)] outline-none focus:ring-2 focus:ring-ring"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} · {relationOf(p.relation).label}
          </option>
        ))}
      </select>
    </label>
  );
}
