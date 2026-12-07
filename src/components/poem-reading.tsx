import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useClientNow } from "@/components/now-card";
import { PhaseLinks } from "@/components/phase-links";
import { PrintMark, SharePrint } from "@/components/share-print";
import { chartOfNow, cityFromBirth, civilParts } from "@/lib/bazi/almanac";
import { ELEMENT_LABEL, type Element } from "@/lib/bazi/constants";
import { neighbors, partOf, poemOfDay, poemVerse, type Poem } from "@/lib/poems";
import { phaseOf } from "@/lib/poems/affinity";
import { usePoemProgress } from "@/lib/poems/progress";
import { useMe } from "@/lib/store";

export function PoemReading({ poem }: { poem: Poem }) {
  const part = partOf(poem.part);
  const { prev, next } = neighbors(poem);
  const markRead = usePoemProgress((s) => s.markRead);
  const verse = poemVerse(poem);
  const intro = poem.blocks.find((b) => b.kind === "prose")?.text;
  const now = useClientNow();
  const me = useMe();
  const imagePhase = phaseOf(poem);

  let today: { element: Element; label: string; same: boolean } | null = null;
  if (now) {
    const city = cityFromBirth(me?.birth);
    const civil = civilParts(city.tz, now);
    const daily = poemOfDay(civil.year, civil.month, civil.day);
    if (daily.id === poem.id) {
      const element = chartOfNow(now, city).pillars.day.stem.element;
      today = {
        element,
        label: ELEMENT_LABEL[element],
        same: element === imagePhase,
      };
    }
  }

  useEffect(() => {
    markRead(poem.id);
  }, [markRead, poem.id]);

  return (
    <article data-sheet="poem" className="flex flex-col gap-6">
      <header>
        <PrintMark />
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          Poems · {part ? part.title : `Part ${poem.part}`} · {ELEMENT_LABEL[imagePhase]}
        </p>
        <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">{poem.title}</h1>
        <p className="mt-2 text-sm text-muted">{poem.by}</p>
        <div className="mt-4">
          <SharePrint
            sheet="poem"
            card={{
              kicker: "Poem",
              title: poem.title,
              subtitle: poem.by,
              lines: (verse ?? poem.message).split("\n").slice(0, 6),
            }}
          />
        </div>
      </header>

      <div className="flex flex-col gap-4">
        {intro ? (
          <p className="text-[15px] leading-relaxed text-muted">
            <span className="mb-1 block text-[11px] uppercase tracking-[0.16em] text-subtle">
              English introduction
            </span>
            {intro}
          </p>
        ) : null}
        {verse ? (
          <p className="whitespace-pre-line rounded-xl bg-paper px-5 py-5 font-serif text-xl leading-snug text-paper-fg shadow-[var(--shadow-paper)]">
            <span className="mb-3 block font-sans text-[11px] uppercase tracking-[0.16em] text-paper-muted">
              English verse
            </span>
            {verse}
          </p>
        ) : null}
        {poem.blocks
          .filter((block) => block.text !== intro && block.text !== verse)
          .map((block, i) =>
            block.kind === "verse" ? (
              <p
                key={i}
                className="whitespace-pre-line rounded-xl bg-paper px-5 py-5 font-serif text-xl leading-snug text-paper-fg shadow-[var(--shadow-paper)]"
              >
                {block.text}
              </p>
            ) : (
              <p key={i} className="text-[15px] leading-relaxed text-muted">
                {block.text}
              </p>
            ),
          )}
      </div>

      <aside className="rounded-xl bg-surface px-5 py-4 shadow-[var(--shadow-border)]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-subtle">The point</p>
        <p className="mt-2 text-[15px] leading-relaxed">{poem.message}</p>
      </aside>

      <section className="flex flex-col gap-2">
        <h2 className="font-serif text-2xl tracking-tight">Where this sits</h2>
        <p className="text-sm leading-relaxed text-muted">
          Images in this poem sit with {ELEMENT_LABEL[imagePhase]}. That is a reading of the
          pictures, not a ruling on the poet.
        </p>
        <PhaseLinks element={imagePhase} />
        {today ? (
          <div className="flex flex-col gap-2 text-sm leading-relaxed text-muted">
            <p>
              This is the poem of the day.
              {today.same
                ? ` Today's phase is also ${today.label}.`
                : ` Today's phase is ${today.label} — the day's weather, separate from the poem's images.`}
            </p>
            <span className="no-print flex flex-wrap gap-2">
              <Link
                to="/"
                hash="today-day"
                className="inline-flex min-h-12 items-center rounded-md bg-surface-2 px-3 text-sm font-medium text-fg shadow-[var(--shadow-border)]"
              >
                Today's pillars
              </Link>
              {today.same ? null : (
                <Link
                  to="/theory"
                  hash={`phase-${today.element}`}
                  className="inline-flex min-h-12 items-center rounded-md bg-surface-2 px-3 text-sm font-medium text-fg shadow-[var(--shadow-border)]"
                >
                  {today.label} in Theory
                </Link>
              )}
            </span>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            <Link to="/" className="no-print text-fg underline-offset-2 hover:underline">
              Today
            </Link>
            <span className="hidden print:inline">Today</span>{" "}
            carries the pillars, the element of the day, and whichever poem the date turns up.
          </p>
        )}
      </section>

      <nav className="no-print grid grid-cols-2 gap-2">
        {prev ? (
          <Link
            to="/poems/$poemId"
            params={{ poemId: prev.id }}
            className="flex min-h-12 flex-col justify-center rounded-md bg-surface-2 px-3 py-2 shadow-[var(--shadow-border)]"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-subtle">Previous</span>
            <span className="font-serif text-lg leading-tight">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to="/poems/$poemId"
            params={{ poemId: next.id }}
            className="flex min-h-12 flex-col justify-center rounded-md bg-surface-2 px-3 py-2 text-right shadow-[var(--shadow-border)]"
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-subtle">Next</span>
            <span className="font-serif text-lg leading-tight">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
