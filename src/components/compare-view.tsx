import { Link } from "@tanstack/react-router";
import { ElementMark } from "@/components/element-mark";
import { PrintMark, SharePrint } from "@/components/share-print";
import { bondElement, type CompareResult } from "@/lib/bazi/compare";
import type { Chart } from "@/lib/bazi/chart";
import { ELEMENT_LABEL } from "@/lib/bazi/constants";
import { poemVerse } from "@/lib/poems";
import { poemForSeed } from "@/lib/poems/affinity";

export function CompareView({
  result,
  nameA,
  nameB,
  seed,
}: {
  result: CompareResult;
  nameA: string;
  nameB: string;
  seed?: string;
}) {
  const element = bondElement(result);
  const poem = poemForSeed(element, seed ?? `${nameA}:${nameB}`);
  const verse = poemVerse(poem);
  const lead = verse ? verse.split("\n").slice(0, 4).join("\n") : poem.message;

  return (
    <div data-sheet="compare" className="flex flex-col gap-8">
      <PrintMark />
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{result.lens.title}</p>
        <h1 className="mt-1 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
          {result.headline}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{result.lens.body}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{result.summary}</p>
      </header>

      <div className="rounded-xl bg-paper px-5 py-6 text-paper-fg shadow-[var(--shadow-paper)]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">Compatibility</p>
        <p className="mt-2 font-serif text-6xl leading-none tracking-tight tabular-nums">
          {result.score}%
        </p>
        <p className="mt-2 text-sm text-paper-muted">
          Day masters, elements, and branch relations. For entertainment and educational purposes only — not a
          promise. {result.combo.title}.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <PersonChip name={nameA} master={result.a.dayMaster.name} han={result.a.dayMaster.han} />
          <PersonChip name={nameB} master={result.b.dayMaster.name} han={result.b.dayMaster.han} />
        </div>
      </div>

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <h2 className="font-serif text-2xl tracking-tight">Ten gods between you</h2>
        <p className="mt-3 text-[15px] leading-relaxed">{result.bond.aToB}</p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{result.bond.bToA}</p>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">{result.combo.title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed">{result.combo.psychology}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{result.combo.body}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{result.combo.path}</p>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">What works</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {result.gifts.map((g) => (
            <li key={g} className="text-[15px] leading-relaxed text-fg">
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Where it frays</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {result.friction.map((g) => (
            <li key={g} className="text-[15px] leading-relaxed text-muted">
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <h2 className="font-serif text-2xl tracking-tight">Animals and palaces</h2>
        <dl className="mt-4 flex flex-col gap-3 text-sm">
          <div>
            <dt className="text-subtle">Year branches</dt>
            <dd className="mt-0.5">
              {result.zodiac.a} · {result.zodiac.b} — {result.zodiac.note}
            </dd>
          </div>
          <div>
            <dt className="text-subtle">Day branches (spouse palace)</dt>
            <dd className="mt-0.5">{result.dayBranch.note}</dd>
          </div>
          <div>
            <dt className="text-subtle">Useful god</dt>
            <dd className="mt-0.5">{result.yongShen.note}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">How to use the current</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {result.advice.map((g) => (
            <li key={g} className="text-[15px] leading-relaxed">
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-serif text-2xl tracking-tight">A poem for the current</h2>
        <p className="text-sm leading-relaxed text-muted">
          Images that sit with {ELEMENT_LABEL[element]}. Not a claim about the poet.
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
        sheet="compare"
        card={{
          kicker: "Compatibility",
          title: `${result.score}%`,
          subtitle: `${nameA} and ${nameB}`,
          lines: [result.headline, result.gifts[0] ?? "", result.friction[0] ?? ""].filter(Boolean),
        }}
      />

      <p className="text-xs text-subtle">
        <ElementMark element={result.a.dayMaster.element} /> ·{" "}
        <ElementMark element={result.b.dayMaster.element} />
      </p>
      <p className="text-xs leading-relaxed text-subtle">For entertainment and educational purposes only.</p>
    </div>
  );
}

export function DualPillars({
  result,
  nameA,
  nameB,
}: {
  result: CompareResult;
  nameA: string;
  nameB: string;
}) {
  return (
    <div className="rounded-xl bg-paper px-3 py-4 text-paper-fg shadow-[var(--shadow-paper)] sm:px-4">
      <p className="px-1 text-[11px] uppercase tracking-[0.18em] text-paper-muted">Two charts</p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <PillarRow name={nameA} you chart={result.a} />
        <PillarRow name={nameB} chart={result.b} />
      </div>
      <p className="mt-3 px-1 text-xs text-paper-muted sm:hidden">You above. Them below.</p>
      <p className="mt-3 hidden px-1 text-xs text-paper-muted sm:block">You on the left. Them on the right.</p>
    </div>
  );
}

function PillarRow({ name, chart, you }: { name: string; chart: Chart; you?: boolean }) {
  const cols = [
    chart.pillars.year,
    chart.pillars.month,
    chart.pillars.day,
    chart.pillars.hour,
  ];
  return (
    <div>
      <p className="px-1 text-sm font-medium">
        {name}
        {you ? <span className="ml-2 text-xs font-normal text-paper-muted">You</span> : null}
      </p>
      <p className="px-1 text-xs text-paper-muted">
        <span className="han mr-1">{chart.dayMaster.han}</span>
        {chart.dayMaster.name}
      </p>
      <div className="mt-2 grid grid-cols-4 gap-1 text-center">
        {cols.map((p, i) => (
          <div key={i} className="rounded-md bg-paper-fg/6 px-1 py-2">
            <p className="text-[10px] uppercase tracking-[0.14em] text-paper-muted">
              {["Year", "Month", "Day", "Hour"][i]}
            </p>
            {p ? (
              <>
                <p className="han mt-1 text-2xl leading-none" style={{ color: `var(--color-${p.stem.element}-ink)` }}>
                  {p.stem.han}
                </p>
                <p className="mt-0.5 text-[10px] leading-tight">{p.stem.name}</p>
                <p className="han mt-1 text-xl leading-none" style={{ color: `var(--color-${p.branch.element}-ink)` }}>
                  {p.branch.han}
                </p>
                <p className="mt-0.5 text-[10px] text-paper-muted">{p.branch.animal}</p>
              </>
            ) : (
              <p className="mt-3 text-paper-muted">—</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonChip({ name, master, han }: { name: string; master: string; han: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.14em] text-paper-muted">{name}</p>
      <p className="mt-1 font-medium">
        <span className="han mr-1">{han}</span>
        {master}
      </p>
    </div>
  );
}
