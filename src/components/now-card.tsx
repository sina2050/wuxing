import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { PhaseLinks } from "@/components/phase-links";
import { liChunOf } from "@/lib/bazi/astronomy";
import { chartOfNow, cityFromBirth, civilParts, jieCalendar, sunAt } from "@/lib/bazi/almanac";
import { calculateChart } from "@/lib/bazi/chart";
import { ELEMENT_LABEL, ELEMENT_VECTOR, HOUR_RANGES, TEN_GODS, hourBranchFromSolar } from "@/lib/bazi/constants";
import type { Person } from "@/lib/bazi/types";

export function useClientNow(intervalMs = 60_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function NowCard({ now, me }: { now: Date | null; me?: Person }) {
  if (!now) {
    return (
      <section
        id="today-pillars"
        className="scroll-mt-4 rounded-xl bg-paper px-5 py-8 text-paper-fg shadow-[var(--shadow-paper)]"
      >
        <p className="text-sm text-paper-muted">Reading the Sun…</p>
      </section>
    );
  }

  const city = cityFromBirth(me?.birth);
  const moment = chartOfNow(now, city);
  const civil = civilParts(city.tz, now);
  const lambda = sunAt(now);
  const terms = jieCalendar(moment.solarYear);
  const nextTerm = terms.find((t) => t.at.getTime() > now.getTime()) ?? terms[0]!;
  const hourBranch = hourBranchFromSolar(moment.solar.hour, moment.solar.minute);
  const hour = HOUR_RANGES.find((h) => h.branch === hourBranch);
  const day = moment.pillars.day;
  const element = day.stem.element;

  const mine = me ? calculateChart(me.birth) : null;
  const yearGod = mine ? TEN_GODS[mine.currentYear.god] : null;
  const usefulNow =
    mine &&
    (mine.yongShen.element === moment.pillars.year.stem.element ||
      mine.yongShen.element === moment.pillars.month.branch.element);

  return (
    <section id="today-pillars" className="scroll-mt-4 flex flex-col gap-3">
      <div className="rounded-xl bg-paper px-5 py-2.5 text-paper-fg shadow-[var(--shadow-paper)]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">Today's pillars</p>
        <h2 className="mt-0.5 font-serif text-2xl leading-tight tracking-tight">
          <span className="han mr-2">{moment.jie.han}</span>
          {moment.jie.name}
        </h2>
        <p className="mt-1 text-sm text-paper-muted">
          {civil.weekday} · solar time at {city.name}. Sun at {lambda.toFixed(1)}°. Next node{" "}
          {nextTerm.name} {nextTerm.at.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}.
        </p>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5 text-center">
          <NowPillar
            title="Year"
            han={`${moment.pillars.year.stem.han}${moment.pillars.year.branch.han}`}
            sub={moment.pillars.year.branch.animal}
          />
          <NowPillar
            title="Month"
            han={`${moment.pillars.month.stem.han}${moment.pillars.month.branch.han}`}
            sub={moment.jie.name}
          />
          <NowPillar
            id="today-day"
            title="Day"
            han={`${day.stem.han}${day.branch.han}`}
            sub={day.stem.name}
          />
          <NowPillar
            title="Hour"
            han={
              moment.pillars.hour
                ? `${moment.pillars.hour.stem.han}${moment.pillars.hour.branch.han}`
                : "—"
            }
            sub={hour?.label ?? ""}
          />
        </div>

        <div id="today-element" className="mt-1.5 flex scroll-mt-4 gap-3 border-t border-paper-fg/10 pt-1.5">
          <img
            src={`/art/${element}.jpg`}
            alt={`${ELEMENT_LABEL[element]} ink painting: ${ELEMENT_VECTOR[element]}`}
            width={96}
            height={96}
            className="size-12 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">Element of the day</p>
            <p className="mt-0.5 font-serif text-2xl tracking-tight">{ELEMENT_LABEL[element]}</p>
            <p className="text-sm text-paper-muted">
              {day.stem.name} · {ELEMENT_VECTOR[element]}
            </p>
          </div>
        </div>
        <PhaseLinks element={element} tone="paper" />

        <p className="mt-1.5 text-sm leading-snug text-paper-muted">
          Solar year {moment.solarYear} · {moment.pillars.year.stem.name}{" "}
          {moment.pillars.year.branch.animal}. Turns at Li Chun (
          {liChunOf(moment.solarYear).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
          ), not 1 January.
        </p>
        {mine && me && yearGod ? (
          <p className="mt-1 text-sm leading-snug text-paper-muted">
            This year on {me.name} is {yearGod.name} ({yearGod.group}). Useful god{" "}
            {ELEMENT_LABEL[mine.yongShen.element]}
            {usefulNow ? " is in the weather." : " is not automatic."}{" "}
            <Link
              to="/chart/$personId"
              params={{ personId: me.id }}
              className="no-print font-medium text-paper-fg underline-offset-2 hover:underline"
            >
              Open your chart
            </Link>
          </p>
        ) : null}
        <p className="mt-1 text-xs leading-relaxed text-paper-muted">
          For entertainment and educational purposes only.
        </p>
      </div>
    </section>
  );
}

function NowPillar({
  id,
  title,
  han,
  sub,
}: {
  id?: string;
  title: string;
  han: string;
  sub: string;
}) {
  return (
    <div id={id} className="scroll-mt-28 rounded-md bg-paper-fg/6 px-1 py-2">
      <p className="text-[10px] uppercase tracking-[0.14em] text-paper-muted">{title}</p>
      <p className="han mt-1 text-2xl leading-none">{han}</p>
      <p className="mt-0.5 text-[10px] leading-tight text-paper-muted">{sub}</p>
    </div>
  );
}
