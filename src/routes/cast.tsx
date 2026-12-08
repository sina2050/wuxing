import { createFileRoute } from "@tanstack/react-router";
import { BirthForm } from "@/components/birth-form";
import { PageHeader } from "@/components/page-header";
import { RELATIONS, type RelationKey } from "@/lib/bazi/relations";
import { usePerson } from "@/lib/store";

type Search = { id?: string; me?: boolean; relation?: RelationKey };

function parseRelation(raw: unknown): RelationKey | undefined {
  return typeof raw === "string" && RELATIONS.some((r) => r.key === raw)
    ? (raw as RelationKey)
    : undefined;
}

export const Route = createFileRoute("/cast")({
  validateSearch: (raw: Record<string, unknown>): Search => ({
    id: typeof raw.id === "string" ? raw.id : undefined,
    me: raw.me === true || raw.me === "1" || raw.me === "true",
    relation: parseRelation(raw.relation),
  }),
  component: CastPage,
});

function CastPage() {
  const { id, me, relation } = Route.useSearch();
  const person = usePerson(id);
  const rel = person?.relation ?? (me ? "self" : relation);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        kicker="People"
        title={person ? person.name : "Save a chart"}
        lede={
          me || rel === "self"
            ? "Date and city are enough. Time refines the hour pillar. After the Day Master is named, Feng Shui opens on your facing — not a catalogue of stems."
            : "Date and city are enough. Time refines the hour pillar. The chart is stored on this device under People."
        }
      />
      <BirthForm
        key={person?.id ?? "new-" + (rel ?? "other")}
        person={person}
        asMe={Boolean(me) || rel === "self"}
        defaultRelation={rel}
        submitLabel={person ? "Save changes" : "Save chart"}
      />
    </div>
  );
}
