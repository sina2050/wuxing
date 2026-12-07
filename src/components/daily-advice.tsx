import { Link } from "@tanstack/react-router";
import { PrintMark, SharePrint } from "@/components/share-print";
import { cityFromBirth, civilParts } from "@/lib/bazi/almanac";
import { calculateChart } from "@/lib/bazi/chart";
import { readDay, TONE_LABEL } from "@/lib/bazi/days";
import { ELEMENT_LABEL } from "@/lib/bazi/constants";
import { poemForSeed } from "@/lib/poems/affinity";
import type { Person } from "@/lib/bazi/types";
import { cn } from "@/lib/utils";

const TONE = {
  favourable: "text-wood",
  neutral: "text-earth",
  challenging: "text-fire",
} as const;

export function DailyAdvice({ now, me }: { now: Date | null; me?: Person }) {
  if (!me) {
    return (
      <section data-sheet="advice" className="flex flex-col gap-3 rounded-xl bg-surface px-5 py-5 shadow-[var(--shadow-border)]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-subtle">Personal advice</p>
        <h2 className="font-serif text-2xl tracking-tight">Add your chart</h2>
        <p className="text-sm leading-relaxed text-muted">
          Save yourself and Today will say how this pillar sits on your Day Master and your useful
          god — negotiations, money, rest — and open a poem that matches the weather.
        </p>
        <Link
          to="/cast"
          search={{ me: true, relation: "self" }}
          className="no-print inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
        >
          Add your chart
        </Link>
        <p className="text-xs leading-relaxed text-subtle">For entertainment and educational purposes only.</p>
      </section>
    );
  }

  if (!now) {
    return (
      <section data-sheet="advice" className="rounded-xl bg-surface px-5 py-5 text-sm text-muted shadow-[var(--shadow-border)]">
        Reading the day against your chart…
      </section>
    );
  }

  const city = cityFromBirth(me.birth);
  const civil = civilParts(city.tz, now);
  const chart = calculateChart(me.birth);
  const read = readDay(chart, civil.year, civil.month, civil.day);
  const poem = poemForSeed(read.poemElement, `${me.id}:${read.iso}`);

  return (
    <section data-sheet="advice" className="flex flex-col gap-3 rounded-xl bg-surface px-5 py-5 shadow-[var(--shadow-border)]">
      <PrintMark />
      <p className="text-[11px] uppercase tracking-[0.18em] text-subtle">Personal advice · {me.name}</p>
      <h2 className="font-serif text-2xl tracking-tight">
        <span className="han mr-2">
          {read.stemHan}
          {read.branchHan}
        </span>
        {read.stemName} {read.animal}
      </h2>
      <p className={cn("text-sm font-medium", TONE[read.tone])}>{TONE_LABEL[read.tone]}</p>
      <p className="text-[15px] leading-relaxed">{read.advice}</p>
      <p className="text-sm leading-relaxed text-muted">{read.why}</p>
      <p className="text-sm leading-relaxed text-muted">
        Useful god {ELEMENT_LABEL[chart.yongShen.element]}. The poem sits with{" "}
        {ELEMENT_LABEL[read.poemElement]} — images, not a claim about the poet.
      </p>
      <Link
        to="/poems/$poemId"
        params={{ poemId: poem.id }}
        className="inline-flex min-h-12 items-center rounded-md bg-surface-2 px-3 text-sm font-medium shadow-[var(--shadow-border)] print:min-h-0 print:bg-transparent print:p-0 print:shadow-none"
      >
        <span className="hidden print:inline">{poem.title} — {poem.by}</span>
        <span className="print:hidden">{poem.title}</span>
      </Link>
      <div className="no-print grid grid-cols-2 gap-2">
        <Link
          to="/days/$personId"
          params={{ personId: me.id }}
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-surface-2 px-2 text-center text-sm font-medium shadow-[var(--shadow-border)]"
        >
          Favourable days
        </Link>
        <Link
          to="/match"
          search={{ a: me.id }}
          className="inline-flex min-h-12 items-center justify-center rounded-md bg-surface-2 px-2 text-center text-sm font-medium shadow-[var(--shadow-border)]"
        >
          Compatibility
        </Link>
      </div>
      <SharePrint
        sheet="advice"
        card={{
          kicker: "Today",
          title: read.advice,
          subtitle: `${me.name} · ${read.stemName} ${read.animal} · ${TONE_LABEL[read.tone]}`,
          lines: [read.why, `Poem: ${poem.title}`],
        }}
      />
      <p className="text-xs leading-relaxed text-subtle">For entertainment and educational purposes only.</p>
    </section>
  );
}
