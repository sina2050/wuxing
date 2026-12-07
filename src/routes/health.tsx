import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BirthForm } from "@/components/birth-form";
import { ElementBars } from "@/components/element-ring";
import { PageHeader } from "@/components/page-header";
import { PhaseLinkList, PoemsOfPhase } from "@/components/phase-links";
import { Button } from "@/components/ui/button";
import { calculateChart } from "@/lib/bazi/chart";
import { ELEMENT_HAN, ELEMENT_LABEL } from "@/lib/bazi/constants";
import { ORGAN, readHealth, type HealthAlert } from "@/lib/bazi/health";
import { useMe } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/health")({ component: HealthPage });

function HealthPage() {
  const me = useMe();
  const mine = useMemo(() => (me ? calculateChart(me.birth) : null), [me]);

  if (!me || !mine) return <HealthGate />;

  const h = readHealth(mine);
  const dm = mine.dayMaster;
  const yangPct = Math.round(h.yangShare * 100);
  const earthPct = Math.round(h.earthShare * 100);
  const yinPct = Math.round(h.yinShare * 100);

  return (
    <article className="flex flex-col gap-8">
      <PageHeader
        kicker="Body"
        title={me.name}
        lede={
          <>
            <span className="han mr-1">{dm.han}</span>
            {dm.name}. The chart as a body climate — not a diagnosis. Branches are the viscera
            (the weight). Stems are the surface. Yong Shen is the organ to feed.
          </>
        }
      />

      <SafetyBanner />

      <section className="rounded-xl bg-paper px-5 py-6 text-paper-fg shadow-[var(--shadow-paper)]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">
          {h.vitality === "strong"
            ? "Strong reserve"
            : h.vitality === "weak"
              ? "Thin reserve"
              : h.vitality}
        </p>
        <h2 className="mt-2 font-serif text-3xl tracking-tight">{h.climateTitle}</h2>
        <p className="mt-3 text-sm leading-relaxed text-paper-muted">{h.climateWhy}</p>
        <p className="mt-3 text-sm leading-relaxed text-paper-muted">{h.vitalityWhy}</p>
        <div className="mt-5 flex h-1.5 overflow-hidden rounded-full bg-paper-fg/10">
          <div
            className="h-full bg-fire"
            style={{ width: `${yangPct}%` }}
            title={`Yang ${yangPct}%`}
          />
          <div
            className="h-full bg-earth"
            style={{ width: `${earthPct}%` }}
            title={`Earth ${earthPct}%`}
          />
          <div
            className="h-full bg-water"
            style={{ width: `${yinPct}%` }}
            title={`Yin ${yinPct}%`}
          />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-paper-muted">
          Yang {yangPct}% (Wood + Fire) · Earth {earthPct}% · Yin {yinPct}% (Metal + Water)
        </p>
        {h.earthBuffer && (
          <p className="mt-3 text-sm leading-relaxed text-paper-muted">{h.earthBuffer.note}</p>
        )}
      </section>

      {h.dayMasterBody && (
        <section className="rounded-xl bg-surface px-4 py-5 shadow-[var(--shadow-border)]">
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Day Master · viscera</p>
          <h2 className="mt-1 font-serif text-2xl tracking-tight">{h.dayMasterBody.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">{h.dayMasterBody.body}</p>
        </section>
      )}

      {h.alerts.length > 0 && (
        <ul className="flex flex-col gap-3">
          {h.alerts.map((a) => (
            <li key={a.key}>
              <AlertCard alert={a} />
            </li>
          ))}
        </ul>
      )}

      <section className="flex flex-col gap-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Organs · overload and support</p>
        <h2 className="font-serif text-3xl tracking-tight">
          {ELEMENT_LABEL[h.dominant]} loads · {ELEMENT_LABEL[h.yongShen]} restores
        </h2>
        <p className="text-[15px] leading-relaxed text-muted">
          The loudest phase overworks its climate. The useful god is what returns the house
          to a mean — often the thinnest, not the one that hurts. Pi and Wei, the classical
          spleen and stomach, are not a modern pancreas. Hun, Shen, Yi, Po and Zhi sit beside
          the organs as education only.
        </p>
        <ElementBars share={mine.elementShare} useful={h.yongShen} />
        <p className="text-xs leading-relaxed text-subtle">
          Chart shares. Not a percentage of disease, risk, or the body.
        </p>
        <ul className="flex flex-col gap-3">
          {h.organs.map((o) => (
            <li
              key={o.element}
              className={cn(
                "rounded-xl px-4 py-4",
                o.role === "overload"
                  ? "bg-surface shadow-[var(--shadow-border)]"
                  : o.role === "support"
                    ? "bg-surface shadow-[var(--shadow-border)]"
                    : "px-0 py-2",
              )}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium">
                  <span className="han mr-2 text-lg">{ELEMENT_HAN[o.element]}</span>
                  {ELEMENT_LABEL[o.element]}
                </p>
                <p className="shrink-0 text-sm text-muted">
                  {o.role === "overload"
                    ? "Overload"
                    : o.role === "support"
                      ? o.element === h.yongShen
                        ? "Useful · 用神"
                        : "Thin"
                      : "Present"}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted">{o.primary}</p>
              {(o.role === "overload" || o.role === "support") && (
                <p className="mt-2 text-sm leading-relaxed text-muted">{o.note}</p>
              )}
              <p className="mt-1 text-xs leading-relaxed text-subtle">{o.tissue}</p>
            </li>
          ))}
        </ul>
      </section>

      {h.rootCause && (
        <section className="rounded-xl bg-surface px-4 py-5 shadow-[var(--shadow-border)]">
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Root cause · not the symptom</p>
          <h2 className="mt-1 font-serif text-2xl tracking-tight">{h.rootCause.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">{h.rootCause.body}</p>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Day branch · the lower house</p>
        <h2 className="font-serif text-3xl tracking-tight">
          <span className="han mr-2">{h.dayBranch.han}</span>
          {h.dayBranch.animal}
        </h2>
        <p className="text-[15px] leading-relaxed text-muted">{h.dayBranch.note}</p>
        <p className="text-sm leading-relaxed text-muted">
          Stems speak the chest, the face, the outer pulse. The day branch is pelvis, hips,
          knees, Jing, the spouse palace. Metal there (Monkey, Rooster) is a cooler in a hot
          chart. Fire there (Snake, Horse) is a kiln.
        </p>
      </section>

      <section className="rounded-xl bg-surface px-4 py-5 shadow-[var(--shadow-border)]">
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Feed this organ</p>
        <h2 className="mt-1 font-serif text-2xl tracking-tight">
          {ELEMENT_LABEL[h.yongShen]} · {ORGAN[h.yongShen].primary}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{mine.yongShen.reason}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{ORGAN[h.yongShen].deplete}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Food, sleep, the room, and a practice carry this climate. This app does not
          prescribe herbs, needles, or doses.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl tracking-tight">Same phases</h2>
        <p className="text-sm leading-relaxed text-muted">
          The phase that loads, the phase that restores, and the Day Master. Correspondence
          only — not a diagnosis. Poems share the weather of the useful god.
        </p>
        <PhaseLinkList
          items={[
            { element: h.dominant, role: "Loads" },
            { element: h.yongShen, role: "Restores · useful god" },
            { element: dm.element, role: "Day Master" },
          ]}
        />
        <PoemsOfPhase element={h.yongShen} limit={2} links={false} />
      </section>

      {h.geography && <p className="text-sm leading-relaxed text-muted">{h.geography}</p>}

      <p className="text-center">
        <Button asChild variant="ghost">
          <Link to="/cast" search={{ id: me.id, me: true, relation: "self" }}>
            Change the date
          </Link>
        </Button>
      </p>

      <p className="text-xs leading-relaxed text-subtle">
        A Fire frame is weather on a map. It is not a percentage of disease or of surgery.
        Pulse and Hetu numbers belong to a clinic.
      </p>
    </article>
  );
}

function SafetyBanner() {
  return (
    <aside className="rounded-xl bg-surface px-4 py-4 text-sm leading-relaxed text-muted shadow-[var(--shadow-border)]">
      <p>
        Educational correspondence only. Not a health assessment. Not treatment advice.
        If the body is already speaking, that belongs to a clinician.
      </p>
      <p className="mt-2">
        Severe chest pain, sudden neurological signs, bleeding in pregnancy, or a high
        fever are not a chart. They are emergency care.
      </p>
    </aside>
  );
}

function HealthGate() {
  return (
    <article className="flex flex-col gap-8">
      <PageHeader
        kicker="Body"
        title="Body"
        lede="Organs, heat and cold, the pelvis as a cooler or a kiln — all of that is read from your chart. Enter a birth date and choose a city."
      />
      <SafetyBanner />
      <BirthForm forceSelf asMe afterSave="health" submitLabel="Calculate the body climate" />
    </article>
  );
}

function AlertCard({ alert }: { alert: HealthAlert }) {
  return (
    <section
      className={cn(
        "rounded-xl px-4 py-4 shadow-[var(--shadow-border)]",
        alert.severity === "loud" ? "bg-paper text-paper-fg" : "bg-surface",
      )}
    >
      <p
        className={cn(
          "text-[11px] uppercase tracking-[0.16em]",
          alert.severity === "loud" ? "text-paper-muted" : "text-subtle",
        )}
      >
        {alert.severity === "loud" ? "Loud configuration" : "Watch"}
      </p>
      <h2 className="mt-1 font-serif text-2xl tracking-tight">{alert.title}</h2>
      <p
        className={cn(
          "mt-2 text-sm leading-relaxed",
          alert.severity === "loud" ? "text-paper-muted" : "text-muted",
        )}
      >
        {alert.body}
      </p>
    </section>
  );
}
