import { Link } from "@tanstack/react-router";
import { PhaseLinks } from "@/components/phase-links";
import { cityFromBirth, chartOfNow, civilParts } from "@/lib/bazi/almanac";
import { ELEMENT_LABEL } from "@/lib/bazi/constants";
import type { Person } from "@/lib/bazi/types";
import { poemOfDay, poemVerse, partShort } from "@/lib/poems";
import { cn } from "@/lib/utils";

const LENS: Record<string, string> = {
  wood: "Wood starts and reaches. Read the poem as a first motion — something that wants to grow before it has a house.",
  fire: "Fire shows itself and spends itself. Read the poem as heat made public: radiance, or the ash after it.",
  earth: "Earth holds and feeds. Read the poem as what stays when other things leave.",
  metal: "Metal cuts and lets go. Read the poem as a decision about what is kept.",
  water: "Water gathers and goes under. Read the poem as depth that arrives before the reason.",
};

export function PoemOfDay({ now, me }: { now: Date | null; me?: Person }) {
  if (!now) {
    return (
      <section
        id="today-poem"
        className="rounded-xl bg-paper px-5 py-8 text-paper-fg shadow-[var(--shadow-paper)]"
      >
        <p className="text-sm text-paper-muted">Choosing today’s poem…</p>
      </section>
    );
  }

  const city = cityFromBirth(me?.birth);
  const civil = civilParts(city.tz, now);
  const poem = poemOfDay(civil.year, civil.month, civil.day);
  const day = chartOfNow(now, city).pillars.day;
  const stem = day.stem;
  const verse = poemVerse(poem);
  const lead =
    verse ?? poem.blocks.find((b) => b.kind === "prose")?.text ?? poem.message;

  return (
    <section id="today-poem" className="scroll-mt-4 rounded-xl bg-paper px-5 py-6 text-paper-fg shadow-[var(--shadow-paper)]">
      <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">
        Poem of the day · {partShort(poem.part)}
      </p>
      <h2 className="mt-2 font-serif text-3xl tracking-tight">{poem.title}</h2>
      <p className="mt-1 text-sm text-paper-muted">{poem.by}</p>
      <div className="mt-4 flex gap-4">
        <img
          src={`/art/${stem.element}.jpg`}
          alt={`${ELEMENT_LABEL[stem.element]} ink painting for the poem of the day`}
          width={96}
          height={96}
          className="size-24 shrink-0 rounded-lg object-cover"
        />
        <p
          className={cn(
            "min-w-0 text-[15px] leading-relaxed",
            verse ? "whitespace-pre-line font-serif text-xl leading-snug" : "line-clamp-6",
          )}
        >
          {lead}
        </p>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-paper-muted">{poem.message}</p>
      <p className="mt-4 text-sm leading-relaxed">
        <Link to="/" hash="today-day" className="font-medium underline-offset-2 hover:underline">
          Today's day pillar {stem.han}
          {day.branch.han}
        </Link>
        {" · "}
        {stem.name}. {LENS[stem.element]} The link is the day’s weather, not a claim about the poet.
      </p>
      <PhaseLinks element={stem.element} tone="paper" />
      <Link
        to="/poems/$poemId"
        params={{ poemId: poem.id }}
        className="inline-flex min-h-12 items-center text-sm font-medium underline-offset-2 hover:underline"
      >
        Read the poem
      </Link>
    </section>
  );
}
