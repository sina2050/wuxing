import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { calculateChart } from "@/lib/bazi/chart";
import {
  CIRCLES,
  circleOf,
  defaultRelationForCircle,
  relationOf,
  type CircleKey,
} from "@/lib/bazi/relations";
import type { Person } from "@/lib/bazi/types";
import { useMe, usePeople } from "@/lib/store";
import { cn } from "@/lib/utils";

type Search = { saved?: string };

const GROUP_COPY: { key: CircleKey; title: string; blurb: string }[] = [
  { key: "self", title: "You", blurb: "Your chart is the reference for every comparison." },
  { key: "family", title: "Family", blurb: "Partner, child, parent, sibling — the house." },
  { key: "work", title: "Work", blurb: "A colleague beside you, or a boss above you." },
  { key: "romance", title: "Romance", blurb: "A crush, or a beginning." },
  { key: "other", title: "Other", blurb: "A friend, client, or anyone else you need to read." },
];

export const Route = createFileRoute("/people")({
  validateSearch: (raw: Record<string, unknown>): Search => ({
    saved: typeof raw.saved === "string" ? raw.saved : undefined,
  }),
  component: PeoplePage,
});

function PeoplePage() {
  const { saved } = Route.useSearch();
  const people = usePeople((s) => s.people);
  const me = useMe();
  const remove = usePeople((s) => s.removePerson);
  const setCompare = usePeople((s) => s.setCompare);
  const [filter, setFilter] = useState<CircleKey | "all">("all");

  const visible = useMemo(
    () =>
      people.filter(
        (p) =>
          filter === "all" ||
          circleOf(p.relation) === filter ||
          (filter === "self" && p.isMe),
      ),
    [people, filter],
  );

  const savedPerson = people.find((p) => p.id === saved);

  function compareWith(person: Person) {
    if (!me || person.id === me.id) return;
    setCompare("a", me.id);
    setCompare("b", person.id);
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-end justify-between gap-3">
        <PageHeader kicker="People" title="People" />
        <Button asChild>
          <Link
            to="/cast"
            search={{
              relation: filter === "all" || filter === "self" ? undefined : defaultRelationForCircle(filter),
              me: filter === "self",
            }}
          >
            <Plus className="size-4" />
            Add
          </Link>
        </Button>
      </header>

      <p className="text-sm leading-relaxed text-muted">
        Charts stay in this browser until you remove them. Save yourself, then family, a
        colleague or boss, a crush. Tap Compare on anyone to read you against that life.
      </p>
      {people.length >= 2 ? (
        <Link
          to="/match"
          className="inline-flex min-h-12 w-fit items-center rounded-md bg-surface-2 px-3 text-sm font-medium shadow-[var(--shadow-border)]"
        >
          Compatibility
        </Link>
      ) : null}

      {savedPerson && (
        <p className="rounded-lg bg-surface px-4 py-3 text-sm text-fg shadow-[var(--shadow-border)]">
          Saved {savedPerson.name} as {relationOf(savedPerson.relation).label}. Open the
          chart, or compare from here.
        </p>
      )}

      <div className="flex flex-wrap gap-1">
        {CIRCLES.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(c.key)}
            className={cn(
              "min-h-12 shrink-0 rounded-md px-3 text-sm",
              filter === c.key
                ? "bg-accent font-medium text-accent-fg"
                : "bg-surface-2 text-muted shadow-[var(--shadow-border)]",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {people.length === 0 ? (
        <EmptyPeople />
      ) : filter === "all" ? (
        <div className="flex flex-col gap-8">
          {GROUP_COPY.map((g) => {
            const members = people.filter(
              (p) => circleOf(p.relation) === g.key || (g.key === "self" && p.isMe),
            );
            if (members.length === 0 && g.key === "other") return null;
            return (
              <section key={g.key} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl tracking-tight">{g.title}</h2>
                    <p className="mt-0.5 text-sm text-muted">{g.blurb}</p>
                  </div>
                  {g.key !== "self" || !me ? (
                    <Button asChild variant="outline" size="sm" className="shrink-0">
                      <Link
                        to="/cast"
                        search={{
                          relation: defaultRelationForCircle(g.key),
                          me: g.key === "self",
                        }}
                      >
                        Add
                      </Link>
                    </Button>
                  ) : null}
                </div>
                {members.length === 0 ? (
                  <p className="rounded-xl bg-surface px-4 py-5 text-sm text-muted shadow-[var(--shadow-border)]">
                    No one in this circle yet.
                    {g.key === "work"
                      ? " A boss is authority weather — add one to see if the office feeds or crushes."
                      : g.key === "romance"
                        ? " A crush is read as wealth, officer, or useful god — not as a promise."
                        : ""}
                  </p>
                ) : (
                  <PersonList
                    people={members}
                    onRemove={remove}
                    onCompare={compareWith}
                    hideCompareSelf
                    canCompare={Boolean(me)}
                  />
                )}
              </section>
            );
          })}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl bg-surface px-5 py-8 text-center shadow-[var(--shadow-border)]">
          <p className="text-sm text-muted">No one in this circle yet.</p>
          <Button asChild className="mt-4" variant="outline">
            <Link to="/cast" search={{ relation: defaultRelationForCircle(filter), me: filter === "self" }}>
              Add one
            </Link>
          </Button>
        </div>
      ) : (
        <PersonList
          people={visible}
          onRemove={remove}
          onCompare={compareWith}
          hideCompareSelf
          canCompare={Boolean(me)}
        />
      )}

      {people.length > 0 && (
        <p className="text-center text-xs leading-relaxed text-subtle">
          {people.length} saved chart{people.length === 1 ? "" : "s"} on this device.
        </p>
      )}
    </div>
  );
}

function EmptyPeople() {
  return (
    <div className="rounded-xl bg-surface px-5 py-10 text-center shadow-[var(--shadow-border)]">
      <p className="font-serif text-2xl">Nothing saved yet</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Save yourself first. Then the house: family, a colleague or boss, a crush. Each
        chart is kept on this device.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button asChild>
          <Link to="/cast" search={{ me: true, relation: "self" }}>
            Save your chart
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/cast" search={{ relation: "partner" }}>
            Add family
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/cast" search={{ relation: "colleague" }}>
            Add a colleague or boss
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/cast" search={{ relation: "crush" }}>
            Add a crush
          </Link>
        </Button>
      </div>
    </div>
  );
}

function PersonList({
  people,
  onRemove,
  onCompare,
  hideCompareSelf,
  canCompare,
}: {
  people: Person[];
  onRemove: (id: string) => void;
  onCompare: (person: Person) => void;
  hideCompareSelf?: boolean;
  canCompare?: boolean;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {people.map((p) => {
        const chart = calculateChart(p.birth);
        const rel = relationOf(p.relation);
        const showCompare = Boolean(canCompare) && !(hideCompareSelf && (p.isMe || p.relation === "self"));
        return (
          <li key={p.id} className="rounded-xl bg-surface shadow-[var(--shadow-border)]">
            <Link
              to="/chart/$personId"
              params={{ personId: p.id }}
              aria-label={`${p.name}, ${rel.label}. ${chart.dayMaster.name}`}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div>
                <p className="font-medium">
                  {p.name}
                  <span className="ml-2 text-[10px] uppercase tracking-wider text-muted" aria-hidden>
                    {rel.label}
                  </span>
                </p>
                <p className="text-sm text-muted">
                  <span className="han mr-1">{chart.dayMaster.han}</span>
                  {chart.dayMaster.name} · {chart.pillars.year.branch.animal}
                </p>
              </div>
              <p className="text-xs text-subtle">{p.birth.date}</p>
            </Link>
            <div className="flex flex-wrap gap-1 border-t border-border px-2 py-1">
              {showCompare && (
                <Link
                  to="/compare"
                  className="flex min-h-12 items-center px-3 text-xs text-muted hover:text-fg"
                  onClick={() => onCompare(p)}
                >
                  Compare
                </Link>
              )}
              <Link
                to="/cast"
                search={{ id: p.id }}
                className="flex min-h-12 items-center px-3 text-xs text-muted hover:text-fg"
              >
                Edit
              </Link>
              <button
                type="button"
                className="ml-auto flex min-h-12 items-center px-3 text-xs text-fire"
                onClick={() => onRemove(p.id)}
                aria-label={`Remove ${p.name}`}
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
