import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, House, PenLine, Plane, Sprout, Users } from "lucide-react";
import { PrintMark, SharePrint } from "@/components/share-print";
import type { Chart } from "@/lib/bazi/chart";
import {
  ACTIVITY_LABEL,
  TONE_LABEL,
  mondayLead,
  monthReads,
  monthTitle,
  type ActivityKey,
  type DayRead,
  type Tone,
} from "@/lib/bazi/days";
import { cn } from "@/lib/utils";

const ICONS: Record<ActivityKey, typeof Plane> = {
  travel: Plane,
  signing: PenLine,
  moving: House,
  starting: Sprout,
  meetings: Users,
  romance: Heart,
};

const DOT: Record<Tone, string> = {
  favourable: "bg-wood",
  neutral: "bg-earth",
  challenging: "bg-fire",
};

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function DayCalendar({
  chart,
  name,
  year,
  month,
  initialDay,
  onMonth,
}: {
  chart: Chart;
  name: string;
  year: number;
  month: number;
  initialDay?: number;
  onMonth: (year: number, month: number) => void;
}) {
  const days = useMemo(() => monthReads(chart, year, month), [chart, year, month]);
  const lead = mondayLead(year, month);
  const [picked, setPicked] = useState<number | null>(initialDay ?? null);
  const selected = days.find((d) => d.day === picked) ?? days[0]!;

  function shift(delta: number) {
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));
    setPicked(1);
    onMonth(next.getUTCFullYear(), next.getUTCMonth() + 1);
  }

  return (
    <div data-sheet="days" className="flex flex-col gap-4">
      <PrintMark />
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="no-print inline-flex size-12 items-center justify-center rounded-md bg-surface-2 text-fg shadow-[var(--shadow-border)]"
          aria-label="Previous month"
          onClick={() => shift(-1)}
        >
          <ChevronLeft className="size-5" />
        </button>
        <h2 className="font-serif text-2xl tracking-tight">{monthTitle(year, month)}</h2>
        <button
          type="button"
          className="no-print inline-flex size-12 items-center justify-center rounded-md bg-surface-2 text-fg shadow-[var(--shadow-border)]"
          aria-label="Next month"
          onClick={() => shift(1)}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[0.625rem] uppercase tracking-normal text-subtle">
        {WEEK.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((d) => {
          const on = d.day === selected.day;
          return (
            <button
              key={d.iso}
              type="button"
              aria-pressed={on}
              aria-label={`${d.day} ${d.weekday}, ${TONE_LABEL[d.tone]}`}
              onClick={() => setPicked(d.day)}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center rounded-md text-sm",
                on ? "bg-accent font-medium text-accent-fg" : "bg-surface-2 text-fg shadow-[var(--shadow-border)]",
              )}
            >
              <span>{d.day}</span>
              <span className={cn("mt-0.5 size-1.5 rounded-full", on ? "bg-accent-fg" : DOT[d.tone])} />
            </button>
          );
        })}
      </div>

      <ul className="flex flex-wrap gap-3 text-xs text-muted">
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-wood" /> Favourable
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-earth" /> Neutral
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-fire" /> Challenging
        </li>
      </ul>

      <DayDetail read={selected} />
      <SharePrint
        sheet="days"
        card={{
          kicker: "Favourable days",
          title: `${selected.stemName} ${selected.animal}`,
          subtitle: `${name} · ${selected.day} ${monthTitle(year, month)} · ${TONE_LABEL[selected.tone]}`,
          lines: [selected.advice, selected.why],
        }}
      />
    </div>
  );
}

function DayDetail({ read }: { read: DayRead }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl bg-paper px-5 py-5 text-paper-fg shadow-[var(--shadow-paper)]">
      <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">
        {read.weekday} · {read.day} {monthTitle(read.year, read.month).replace(` ${read.year}`, "")}
      </p>
      <h3 className="font-serif text-3xl tracking-tight">
        <span className="han mr-2">
          {read.stemHan}
          {read.branchHan}
        </span>
        {read.stemName} {read.animal}
      </h3>
      <p className="text-sm font-medium">{TONE_LABEL[read.tone]}</p>
      <p className="text-[15px] leading-relaxed">{read.advice}</p>
      <p className="text-sm leading-relaxed text-paper-muted">{read.why}</p>
      <ul className="mt-1 flex flex-col gap-2">
        {read.activities.map((act) => {
          const Icon = ICONS[act.key];
          return (
            <li key={act.key} className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-paper-fg/10">
                <Icon className="size-4" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 pt-1">
                <span className="block text-sm font-medium">
                  {ACTIVITY_LABEL[act.key]} · {TONE_LABEL[act.tone]}
                </span>
                <span className="block text-sm text-paper-muted">{act.note}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-xs leading-relaxed text-paper-muted">
        For entertainment and educational purposes only. The dot is a climate, not a command.
      </p>
    </article>
  );
}
