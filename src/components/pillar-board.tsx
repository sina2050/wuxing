import type { Chart, Pillar } from "@/lib/bazi/chart";
import { TEN_GODS } from "@/lib/bazi/constants";
import { ElementDot } from "@/components/element-mark";
import { cn } from "@/lib/utils";

const COLS: { key: Pillar["key"]; title: string }[] = [
  { key: "year", title: "Year" },
  { key: "month", title: "Month" },
  { key: "day", title: "Day" },
  { key: "hour", title: "Hour" },
];

export function PillarBoard({ chart }: { chart: Chart }) {
  return (
    <div className="rounded-xl bg-paper p-3 text-paper-fg shadow-[var(--shadow-paper)] sm:p-4">
      <div className="mb-3 flex items-end justify-between px-1">
        <p className="font-serif text-lg leading-tight tracking-tight">Four Pillars</p>
        <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">BaZi · 八字</p>
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {COLS.map((col) => {
          const pillar = chart.pillars[col.key];
          return (
            <PillarColumn
              key={col.key}
              title={col.title}
              pillar={pillar}
              highlight={col.key === "day"}
            />
          );
        })}
      </div>
      <p className="mt-3 px-1 text-[11px] leading-relaxed text-paper-muted">
        Day stem is the Day Master — the self. Day branch is the marriage palace.
        {chart.pillars.hour
          ? ""
          : " Hour unknown; the fourth pillar is silent."}
      </p>
    </div>
  );
}

function PillarColumn({
  title,
  pillar,
  highlight,
}: {
  title: string;
  pillar: Pillar | null;
  highlight?: boolean;
}) {
  if (!pillar) {
    return (
      <div className="flex min-h-52 flex-col rounded-lg bg-paper-fg/5 px-1 py-3 text-center">
        <p className="text-[10px] uppercase tracking-[0.16em] text-paper-muted">{title}</p>
        <p className="mt-8 font-serif text-2xl text-paper-muted">—</p>
        <p className="mt-2 text-[11px] text-paper-muted">Unknown</p>
      </div>
    );
  }

  const god = TEN_GODS[pillar.god];
  return (
    <div
      className={cn(
        "flex min-h-52 flex-col items-center rounded-lg px-1 py-3 text-center",
        highlight ? "bg-paper-fg/8" : "bg-transparent",
      )}
    >
      <p className="text-[10px] uppercase tracking-[0.16em] text-paper-muted">{title}</p>
      {highlight && (
        <p className="mt-0.5 text-[10px] font-medium text-paper-fg/70">Master</p>
      )}
      <p className="han mt-3 text-4xl leading-none sm:text-5xl" style={{ color: `var(--color-${pillar.stem.element}-ink)` }}>
        {pillar.stem.han}
      </p>
      <p className="mt-1 text-[11px] font-medium leading-tight">{pillar.stem.name}</p>
      <p className="mt-3 han text-3xl leading-none sm:text-4xl" style={{ color: `var(--color-${pillar.branch.element}-ink)` }}>
        {pillar.branch.han}
      </p>
      <p className="mt-1 text-[11px] leading-tight">{pillar.branch.animal}</p>
      <p className="mt-2 flex items-center gap-1 text-[10px] text-paper-muted">
        <ElementDot element={pillar.stem.element} />
        <span className="han">{god.han}</span>
        {god.short}
      </p>
    </div>
  );
}
