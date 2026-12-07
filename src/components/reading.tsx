import { Link } from "@tanstack/react-router";
import { GitCompare, Pencil } from "lucide-react";
import { ElementBars } from "@/components/element-ring";
import { ChartPoem } from "@/components/phase-links";
import { PillarBoard } from "@/components/pillar-board";
import { PrintMark, SharePrint } from "@/components/share-print";
import { Button } from "@/components/ui/button";
import type { Chart } from "@/lib/bazi/chart";
import { pillarList } from "@/lib/bazi/chart";
import { ELEMENT_LABEL, ELEMENT_VECTOR, TEN_GODS } from "@/lib/bazi/constants";
import { DAY_MASTER, ELEMENT_PSYCHE, PILLAR_MEANING } from "@/lib/bazi/copy";
import { relationOf } from "@/lib/bazi/relations";
import type { Person } from "@/lib/bazi/types";
import { useMe, usePeople } from "@/lib/store";

export function Reading({ person, chart }: { person: Person; chart: Chart }) {
  const dm = DAY_MASTER[chart.dayMaster.key]!;
  const psyche = ELEMENT_PSYCHE[chart.dayMaster.element];
  const setCompare = usePeople((s) => s.setCompare);
  const me = useMe();
  const solar = chart.solar;
  const solarLabel = `${pad(solar.hour)}:${pad(solar.minute)} on ${solar.year}-${pad(solar.month)}-${pad(solar.day)}`;

  return (
    <div data-sheet="chart" className="flex flex-col gap-8 pb-4">
      <header className="rise-in flex flex-col gap-2">
        <PrintMark />
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
          {person.isMe ? "Your chart" : relationOf(person.relation).label}
        </p>
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-serif text-4xl leading-none tracking-tight">{person.name}</h1>
          <div className="no-print flex gap-1">
            <Button asChild variant="ghost" size="icon" aria-label="Edit">
              <Link to="/cast" search={{ id: person.id }}>
                <Pencil className="size-4" />
              </Link>
            </Button>
            {!person.isMe && me && me.id !== person.id && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Compare"
                onClick={() => {
                  setCompare("a", me.id);
                  setCompare("b", person.id);
                }}
                asChild
              >
                <Link to="/compare">
                  <GitCompare className="size-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
        <p className="text-sm text-muted">
          {chart.dayMaster.name} Day Master · {chart.pillars.year.branch.animal} year ·{" "}
          {person.birth.placeName}
        </p>
        <p className="text-sm leading-relaxed text-muted">Solar {solarLabel}.</p>
        <p className="text-sm leading-relaxed text-subtle">{chart.solarAudit}</p>
        <p className="text-xs text-subtle">
          The year animal is 1 of 8 characters. It is not the sign.
        </p>
        <div className="no-print mt-2 flex flex-wrap gap-2">
          <Link
            to="/days/$personId"
            params={{ personId: person.id }}
            className="inline-flex min-h-12 items-center rounded-md bg-surface-2 px-3 text-sm font-medium shadow-[var(--shadow-border)]"
          >
            Favourable days
          </Link>
          <Link
            to="/match"
            search={
              person.isMe || !me || me.id === person.id
                ? { a: person.id }
                : { a: me.id, b: person.id }
            }
            className="inline-flex min-h-12 items-center rounded-md bg-surface-2 px-3 text-sm font-medium shadow-[var(--shadow-border)]"
          >
            Compatibility
          </Link>
        </div>
        <SharePrint
          sheet="chart"
          card={{
            kicker: "Chart",
            title: person.name,
            subtitle: `${chart.dayMaster.name} · useful god ${ELEMENT_LABEL[chart.yongShen.element]}`,
            lines: [dm.essence],
          }}
        />
      </header>

      <PillarBoard chart={chart} />

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <Kicker>Day Master</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">{dm.title}</h2>
        <p className="mt-1 text-sm text-muted">{ELEMENT_VECTOR[chart.dayMaster.element]}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-fg">{dm.essence}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{dm.psyche}</p>
        <dl className="mt-5 grid gap-3 text-sm">
          <Row k="Gift" v={dm.gift} />
          <Row k="Shadow" v={dm.shadow} />
        </dl>
      </section>

      <section>
        <Kicker>Five phases</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">Balance of Qi</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Strength {chart.strength.kind} · score {Math.round(chart.strength.score)}. The score
          is the sum below, not a black box. Season commands{" "}
          {ELEMENT_LABEL[chart.pillars.month.branch.element]}.
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {chart.strength.notes.map((n) => (
            <li key={n} className="text-sm leading-relaxed text-muted">
              {n}
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <ElementBars
            share={chart.elementShare}
            useful={chart.yongShen.element}
            avoid={chart.yongShen.avoid}
          />
        </div>
      </section>

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <Kicker>Useful god · 用神</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">
          {ELEMENT_LABEL[chart.yongShen.element]}
        </h2>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted">
          {chart.yongShen.method}
        </p>
        <p className="mt-4 text-[15px] leading-relaxed">{chart.yongShen.reason}</p>
        <dl className="mt-5 grid gap-3 text-sm">
          <Row k="Support" v={ELEMENT_LABEL[chart.yongShen.support]} />
          <Row k="Avoid" v={ELEMENT_LABEL[chart.yongShen.avoid]} />
          <Row
            k="Ming Gua"
            v={`Kua ${chart.mingGua.number} · ${chart.mingGua.group === "east" ? "East" : "West"} group · sit ${chart.mingGua.lucky[0]!.label.toLowerCase()}`}
          />
        </dl>
        <p className="mt-4 text-sm text-muted">
          Sitting and the room are on{" "}
          <Link to="/fengshui" className="no-print underline decoration-border underline-offset-4 hover:text-fg">
            Feng Shui
          </Link>
          <span className="hidden print:inline">Feng Shui</span>
          . Organs, heat and the pelvis are on{" "}
          <Link to="/health" className="no-print underline decoration-border underline-offset-4 hover:text-fg">
            Body
          </Link>
          <span className="hidden print:inline">Body</span>
          .
        </p>
      </section>

      <ChartPoem
        useful={chart.yongShen.element}
        dayMaster={chart.dayMaster.element}
        seed={person.id}
      />

      <section>
        <Kicker>Structure</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">How the pillars speak</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {pillarList(chart).map((p) => (
            <li key={p.key} className="rounded-lg bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium">
                  <span className="han mr-2 text-lg">{p.stem.han}{p.branch.han}</span>
                  {p.label}
                </p>
                <p className="text-xs text-muted">
                  <span className="han mr-1">{TEN_GODS[p.god].han}</span>
                  {TEN_GODS[p.god].name}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted">{PILLAR_MEANING[p.key]}</p>
              <p className="mt-2 text-xs text-subtle">
                Hidden: {p.hidden.map((h) => `${h.stem.han} ${h.stem.name}`).join(" · ") || "—"}
                {" · "}
                Stage: {p.stage.name} ({p.stage.han})
              </p>
              {chart.roots
                .filter((r) => r.key === p.key)
                .map((r) => (
                  <p key={r.key} className="mt-1 text-xs text-subtle">
                    {r.status === "rooted" ? "Rooted" : "Floating"} · {r.where}
                  </p>
                ))}
            </li>
          ))}
        </ul>
        {chart.interactions.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {chart.interactions.map((it, i) => (
              <li key={i} className="text-sm leading-relaxed text-muted">
                <span className="font-medium text-fg">{it.label}.</span> {it.detail}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <Kicker>流年 · 流月</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">This year, this month</h2>
        <p className="mt-3 text-sm leading-relaxed">
          <span className="han mr-1">{chart.currentYear.stem.han}{chart.currentYear.branch.han}</span>
          {chart.currentYear.year} · {chart.currentYear.stem.name} {chart.currentYear.branch.animal} ·{" "}
          {TEN_GODS[chart.currentYear.god].name}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          <span className="han mr-1">{chart.currentMonth.stem.han}{chart.currentMonth.branch.han}</span>
          This solar month · {chart.currentMonth.stem.name} {chart.currentMonth.branch.animal} ·{" "}
          {TEN_GODS[chart.currentMonth.god].name}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {chart.transitNotes.map((n) => (
            <li key={n} className="text-sm leading-relaxed text-muted">
              {n}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <Kicker>Body · classical correspondence</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">{psyche.organ}</h2>
        <p className="mt-4 text-[15px] leading-relaxed">{dm.body}</p>
        <p className="mt-3 text-sm text-muted">Excess: {psyche.excess}</p>
        <p className="mt-1 text-sm text-muted">Deficit: {psyche.deficit}</p>
        <p className="mt-4 text-xs leading-relaxed text-subtle">
          Traditional cosmology, not a diagnosis. It does not replace a physician.
        </p>
      </section>

      <section>
        <Kicker>Path</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">Work and bonds</h2>
        <p className="mt-4 text-[15px] leading-relaxed">{dm.career}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{dm.bonds}</p>
      </section>

      {chart.luck && (
        <section>
          <Kicker>Ten-year luck · 大运</Kicker>
          <h2 className="mt-1 font-serif text-2xl tracking-tight">
            {chart.luck.direction === "forward" ? "Forward" : "Reverse"} sequence
          </h2>
          <p className="mt-2 text-sm text-muted">
            First cycle near age {chart.luck.startAgeYears.toFixed(1)}.
          </p>
          <ol className="mt-4 divide-y divide-border overflow-hidden rounded-xl bg-surface shadow-[var(--shadow-border)]">
            {chart.luck.cycles.map((c) => (
              <li key={c.yearFrom} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">
                    <span className="han mr-2 text-base">{c.stem.han}{c.branch.han}</span>
                    {c.stem.name} {c.branch.animal}
                  </p>
                  <p className="text-xs text-muted">
                    Age {c.ageFrom}–{c.ageTo} · {c.yearFrom}–{c.yearTo} · {TEN_GODS[c.god].name}
                  </p>
                </div>
                <span className="text-xs text-subtle">{ELEMENT_LABEL[c.element]}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="rounded-xl bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
        <Kicker>This solar year</Kicker>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">
          {chart.currentYear.year} · {chart.currentYear.stem.han}
          {chart.currentYear.branch.han} {chart.currentYear.stem.name} {chart.currentYear.branch.animal}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Arrives as {TEN_GODS[chart.currentYear.god].name} ({TEN_GODS[chart.currentYear.god].han})
          relative to your Day Master. The year begins at Li Chun, not 1 January.
        </p>
      </section>

      <p className="text-xs leading-relaxed text-subtle">
        True solar time {solarLabel}. Sun at {chart.solar.sunLongitude.toFixed(1)}° ecliptic.
        Month opens at {chart.jie.han} {chart.jie.name}. Civil clock was taken in{" "}
        {person.birth.timeZone.replace(/_/g, " ")}.
      </p>
    </div>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{children}</p>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-3">
      <dt className="text-subtle">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}
