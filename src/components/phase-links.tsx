import { Link } from "@tanstack/react-router";
import { ELEMENT_LABEL, type Element } from "@/lib/bazi/constants";
import { poemForSeed, poemsOf } from "@/lib/poems/affinity";
import { poemVerse } from "@/lib/poems";
import { cn } from "@/lib/utils";

export function PhaseLinks({
  element,
  role,
  tone = "ink",
}: {
  element: Element;
  role?: string;
  tone?: "ink" | "paper";
}) {
  const name = ELEMENT_LABEL[element];
  const quiet = tone === "paper" ? "text-paper-muted" : "text-muted";
  const chip =
    tone === "paper"
      ? "bg-paper-fg/10 text-paper-fg"
      : "bg-surface-2 text-fg shadow-[var(--shadow-border)]";
  return (
    <div className="flex flex-col">
      {role ? <p className={cn("text-sm leading-relaxed", quiet)}>{role}</p> : null}
      <p className="no-print mt-1 flex flex-wrap gap-2">
        <Link
          to="/theory"
          hash={`phase-${element}`}
          className={cn(
            "inline-flex min-h-12 items-center rounded-md px-3 text-sm font-medium",
            chip,
          )}
        >
          {name} in Theory
        </Link>
        <Link
          to="/poems"
          search={{ element }}
          className={cn(
            "inline-flex min-h-12 items-center rounded-md px-3 text-sm font-medium",
            chip,
          )}
        >
          {name} in Poems
        </Link>
      </p>
    </div>
  );
}

export function PhaseLinkList({
  items,
}: {
  items: { element: Element; role: string }[];
}) {
  const grouped: { element: Element; role: string }[] = [];
  for (const item of items) {
    const found = grouped.find((row) => row.element === item.element);
    if (found) found.role = `${found.role} · ${item.role}`;
    else grouped.push({ element: item.element, role: item.role });
  }
  return (
    <ul className="flex flex-col gap-2">
      {grouped.map((row) => (
        <li key={row.element}>
          <PhaseLinks element={row.element} role={row.role} />
        </li>
      ))}
    </ul>
  );
}

export function PoemsOfPhase({
  element,
  limit = 3,
  links = true,
}: {
  element: Element;
  limit?: number;
  links?: boolean;
}) {
  const poems = poemsOf(element).slice(0, limit);
  return (
    <div className="mt-4 flex flex-col gap-1 border-t border-border pt-4">
      <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Related poems</p>
      <p className="text-sm leading-relaxed text-muted">
        Images that sit with {ELEMENT_LABEL[element]}. A shared weather, not a claim about the poet.
      </p>
      <ul>
        {poems.map((poem) => (
          <li key={poem.id}>
            <Link
              to="/poems/$poemId"
              params={{ poemId: poem.id }}
              className="flex min-h-12 flex-col justify-center py-1.5"
            >
              <span className="font-serif text-lg leading-tight">{poem.title}</span>
              <span className="text-sm text-muted">{poem.by}</span>
            </Link>
          </li>
        ))}
      </ul>
      {links ? <PhaseLinks element={element} /> : null}
    </div>
  );
}

export function ChartPoem({
  useful,
  dayMaster,
  seed,
}: {
  useful: Element;
  dayMaster: Element;
  seed: string;
}) {
  const poem = poemForSeed(useful, `${seed}:useful`);
  const dayPoem = dayMaster === useful ? null : poemForSeed(dayMaster, `${seed}:day`);
  const verse = poemVerse(poem);
  const lead = verse ? verse.split("\n").slice(0, 4).join("\n") : poem.message;

  return (
    <section className="rounded-xl bg-paper px-5 py-6 text-paper-fg shadow-[var(--shadow-paper)]">
      <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">
        Poem · useful god
      </p>
      <h2 className="mt-2 font-serif text-3xl tracking-tight">{poem.title}</h2>
      <p className="mt-1 text-sm text-paper-muted">{poem.by}</p>
      <p
        className={cn(
          "mt-4 text-[15px] leading-relaxed",
          verse ? "whitespace-pre-line font-serif text-xl leading-snug" : "",
        )}
      >
        {lead}
      </p>
      <p className="mt-4 text-sm leading-relaxed text-paper-muted">
        Chosen because the useful god is {ELEMENT_LABEL[useful]}.
        {dayMaster === useful
          ? " The Day Master is the same phase."
          : ` The Day Master is ${ELEMENT_LABEL[dayMaster]}, a different phase.`}{" "}
        Images that sit with that weather — not a fortune, and not a diagnosis.
      </p>
      <Link
        to="/poems/$poemId"
        params={{ poemId: poem.id }}
        className="no-print mt-2 inline-flex min-h-12 items-center text-sm font-medium underline-offset-2 hover:underline"
      >
        Read the poem
      </Link>
      {dayPoem ? (
        <p className="text-sm leading-relaxed text-paper-muted">
          <Link
            to="/poems/$poemId"
            params={{ poemId: dayPoem.id }}
            className="no-print inline-flex min-h-12 items-center text-paper-fg underline-offset-2 hover:underline"
          >
            {dayPoem.title}
          </Link>
          <span className="hidden print:inline">{dayPoem.title}</span>
          {" — images with the Day Master, "}
          {ELEMENT_LABEL[dayMaster]}.
        </p>
      ) : null}
      <div className="mt-2 flex flex-col gap-2">
        <PhaseLinks element={useful} role="Useful god" tone="paper" />
        {dayMaster !== useful ? (
          <PhaseLinks element={dayMaster} role="Day Master" tone="paper" />
        ) : null}
      </div>
    </section>
  );
}
