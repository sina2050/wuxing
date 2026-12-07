import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { PhaseLinks } from "@/components/phase-links";
import { ELEMENT_LABEL, ELEMENTS, type Element } from "@/lib/bazi/constants";
import { PARTS, POEMS, partOf, partShort, poemVerse, type Poem } from "@/lib/poems";
import { phaseOf } from "@/lib/poems/affinity";
import { poemsReadCount, usePoemProgress } from "@/lib/poems/progress";
import { cn } from "@/lib/utils";

type Search = { element?: Element };

export const Route = createFileRoute("/poems/")({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const element = raw.element;
    return typeof element === "string" && (ELEMENTS as string[]).includes(element)
      ? { element: element as Element }
      : {};
  },
  component: PoemsPage,
});

function PoemsPage() {
  const { element } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState("");
  const [part, setPart] = useState<number | "all">("all");
  const phase = element ?? "all";
  const query = q.trim().toLowerCase();

  const visible = useMemo(
    () =>
      POEMS.filter((poem) => {
        if (part !== "all" && poem.part !== part) return false;
        if (phase !== "all" && phaseOf(poem) !== phase) return false;
        if (!query) return true;
        const blob = [poem.title, poem.by, poem.message, ...poem.blocks.map((b) => b.text)]
          .join("\n")
          .toLowerCase();
        return blob.includes(query);
      }),
    [part, phase, query],
  );

  const groups = PARTS.map((era) => ({
    era,
    poems: visible.filter((poem) => poem.part === era.id),
  })).filter((g) => g.poems.length > 0);

  const readIds = usePoemProgress((s) => s.ids);
  const read = poemsReadCount(readIds);
  const total = POEMS.length;

  return (
    <article className="flex flex-col gap-8">
      <img
        src="/art/poems.jpg"
        alt="Ink painting of brush, paper, and mist for the poem anthology"
        width={960}
        height={540}
        className="aspect-[16/9] w-full rounded-xl object-cover"
      />
      <PageHeader
        kicker="Poems"
        title="Poems"
        lede="English readings of one hundred and fifty Chinese poems. Each one sits with the phase its images share. Open a title for the verse and the explanation."
      />
      <p className="text-sm text-muted" aria-live="polite">
        Read {read} / {total}
      </p>

      <div className="flex flex-col gap-3">
        <label className="sr-only" htmlFor="poem-find">
          Find a poem
        </label>
        <Input
          id="poem-find"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Title, poet, or a line"
          autoComplete="off"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Parts of the book">
          <EraChip active={part === "all"} onClick={() => setPart("all")}>
            All
          </EraChip>
          {PARTS.map((era) => (
            <EraChip key={era.id} active={part === era.id} onClick={() => setPart(era.id)}>
              {partShort(era.id)}
            </EraChip>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Phases">
          <EraChip
            active={phase === "all"}
            onClick={() => navigate({ search: {}, replace: true })}
          >
            Any phase
          </EraChip>
          {ELEMENTS.map((el) => (
            <EraChip
              key={el}
              active={phase === el}
              onClick={() => navigate({ search: { element: el }, replace: true })}
            >
              {ELEMENT_LABEL[el]}
            </EraChip>
          ))}
        </div>
        {phase !== "all" ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm leading-relaxed text-muted">
              Images that sit with {ELEMENT_LABEL[phase]}. Not a ruling on the poet.
            </p>
            <Link
              to="/theory"
              hash={`phase-${phase}`}
              className="inline-flex min-h-12 w-fit items-center rounded-md bg-surface-2 px-3 text-sm font-medium text-fg shadow-[var(--shadow-border)]"
            >
              {ELEMENT_LABEL[phase]} in Theory
            </Link>
          </div>
        ) : null}
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted">No poem matches that.</p>
      ) : (
        groups.map(({ era, poems }) => (
          <section key={era.id} id={`part-${era.id}`} className="flex scroll-mt-4 flex-col gap-3">
            <header>
              <h2 className="font-serif text-2xl tracking-tight">{era.title}</h2>
              {part !== "all" || phase !== "all" || query ? null : (
                <p className="mt-2 text-sm leading-relaxed text-muted">{era.paragraphs[0]}</p>
              )}
            </header>
            <ul className="flex flex-col gap-2">
              {poems.map((poem) => (
                <li key={poem.id} id={poem.id} className="scroll-mt-4">
                  <PoemRow poem={poem} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </article>
  );
}

function EraChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "min-h-12 rounded-md px-3 text-sm",
        active ? "bg-accent text-accent-fg" : "bg-surface-2 text-muted shadow-[var(--shadow-border)]",
      )}
    >
      {children}
    </button>
  );
}

function PoemRow({ poem }: { poem: Poem }) {
  const era = partOf(poem.part);
  const verse = poemVerse(poem);
  const markRead = usePoemProgress((s) => s.markRead);
  return (
    <details
      className="group rounded-xl bg-surface shadow-[var(--shadow-border)]"
      onToggle={(e) => {
        if ((e.currentTarget as HTMLDetailsElement).open) markRead(poem.id);
      }}
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-xl leading-tight">{poem.title}</span>
          <span className="mt-0.5 block text-sm text-muted">
            {poem.by}
            {era ? ` · ${partShort(era.id)}` : ""}
            {" · "}
            {ELEMENT_LABEL[phaseOf(poem)]}
          </span>
          {verse ? (
            <span className="mt-1 block line-clamp-1 font-serif text-base leading-snug">
              {verse.split("\n")[0]}
            </span>
          ) : null}
        </span>
        <ChevronRight className="size-4 shrink-0 text-subtle transition-transform duration-[var(--motion-quick)] group-open:rotate-90" />
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-4">
        {poem.blocks.map((block, i) =>
          block.kind === "verse" ? (
            <p
              key={i}
              className="whitespace-pre-line rounded-lg bg-paper px-4 py-4 font-serif text-lg leading-snug text-paper-fg"
            >
              {block.text}
            </p>
          ) : (
            <p key={i} className="text-sm leading-relaxed text-muted">
              {block.text}
            </p>
          ),
        )}
        <p className="rounded-lg bg-surface-2 px-3 py-3 text-sm leading-relaxed">{poem.message}</p>
        <PhaseLinks element={phaseOf(poem)} />
      </div>
    </details>
  );
}
