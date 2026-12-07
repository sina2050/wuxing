import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BirthForm } from "@/components/birth-form";
import { Compass } from "@/components/compass";
import { PageHeader } from "@/components/page-header";
import { PhaseLinkList, PoemsOfPhase } from "@/components/phase-links";
import { Button } from "@/components/ui/button";
import { calculateChart } from "@/lib/bazi/chart";
import { ELEMENT_LABEL, type Element } from "@/lib/bazi/constants";
import {
  CARDINALS,
  ELEMENT_FENG,
  fengOfStem,
  mediator,
  type ColorChip,
  type MingGua,
} from "@/lib/bazi/fengshui";
import { useMe } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/fengshui")({ component: FengShuiPage });

function FengShuiPage() {
  const me = useMe();
  const mine = useMemo(() => (me ? calculateChart(me.birth) : null), [me]);

  if (!me || !mine) return <FengShuiGate />;

  const fs = fengOfStem(mine.dayMaster.key);
  const stem = fs.stem;
  const officeSecs = fs.officeFacing !== fs.facing ? [fs.officeFacing] : [];
  const kua = mine.mingGua;
  const yong = mine.yongShen;

  return (
    <article className="flex flex-col gap-8">
      <PageHeader
        kicker="Feng Shui"
        title={me.name}
        lede={
          <>
            <span className="han mr-1">{stem.han}</span>
            {stem.name} Day Master · Kua {kua.number}. Looking is Peak. Sitting is Ming Gua. The
            room follows the useful god — {ELEMENT_LABEL[yong.element].toLowerCase()}. Three maps,
            not one: Peak is where you look, Ming Gua is where you sit, the useful god is the room.
            Ming Gua is not the Day Master.
          </>
        }
      />

      <aside className="rounded-xl bg-surface px-4 py-4 text-sm leading-relaxed text-muted shadow-[var(--shadow-border)]">
        Personal orientation and room climate. Not a building survey. Not a guaranteed
        outcome. Not construction advice and not medical advice. This app never measures
        how the building sits or faces. It projects your Peak, your Ming Gua, and your
        useful god onto a north-up diagram.
      </aside>

      <section className="rounded-xl bg-paper px-5 py-6 text-paper-fg shadow-[var(--shadow-paper)]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-paper-muted">
          {stem.polarity === "yang" ? "Yang" : "Yin"} · {ELEMENT_LABEL[stem.element]}
        </p>
        <h2 className="mt-2 font-serif text-3xl tracking-tight">
          Face {fs.facingLabel.toLowerCase()}
        </h2>
        <p className="mt-1 font-serif text-xl tracking-tight">
          Sit {kua.lucky[0]!.label.toLowerCase()}
        </p>
        <p className="mt-2 text-sm text-paper-muted">
          Peak 帝旺 at <span className="han">{fs.peak.han}</span> {fs.peak.animal}. Sheng Qi{" "}
          <span className="han">{kua.lucky[0]!.han}</span> {kua.lucky[0]!.name}.
        </p>
        <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-paper-muted">
          Room follows {ELEMENT_LABEL[yong.element]}
        </p>
        <ColorRow chips={ELEMENT_FENG[yong.element].colors} dark />
      </section>

      <div className="mx-auto w-full max-w-sm px-1 pb-2">
        <Compass active={fs.facing} secondary={officeSecs} />
        <p className="mt-2 text-center text-xs leading-relaxed text-subtle">
          North up. Solid wedge is Peak — the desk faces this way. Soft wedge is Office.
          The bed follows Ming Gua, Heavenly Doctor, named below. A different map.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <p className="text-[15px] leading-relaxed text-muted">{fs.whyFacing}</p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Look toward · Peak 帝旺</p>
            <p className="mt-1 font-serif text-2xl tracking-tight">{fs.facingLabel}</p>
            <p className="mt-1 text-sm text-muted">
              <span className="han mr-1">{fs.peak.han}</span>
              {fs.peak.animal}
            </p>
            <p className="mt-1 text-sm text-muted">
              <span className="han mr-1">{fs.gua.han}</span>
              {fs.gua.name}
              {fs.degrees !== null ? ` · ${fs.degrees}°` : ""}
            </p>
          </div>
          <div className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Also · Office 临官</p>
            <p className="mt-1 font-serif text-2xl tracking-tight">{fs.officeFacingLabel}</p>
            <p className="mt-1 text-sm text-muted">
              <span className="han mr-1">{fs.office.han}</span>
              {fs.office.animal}
            </p>
            <p className="mt-1 text-sm text-muted">
              <span className="han mr-1">{fs.officeGua.han}</span>
              {fs.officeGua.name}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">On the body · Sheng of the stem</p>
          <ColorRow chips={fs.colors} />
          <p className="mt-2 text-sm leading-relaxed text-muted">{fs.whyColors}</p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Colours that drain this stem</p>
          <ColorRow chips={fs.avoid} />
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Work and practice</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{fs.activities}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{fs.desk}</p>
        </div>
      </section>

      <MingGuaPanel kua={kua} />

      <RoomPanel
        name={me.name}
        kind={mine.strength.kind}
        self={mine.dayMaster.element}
        useful={yong.element}
        method={yong.method}
        reason={yong.reason}
        avoid={yong.avoid}
      />

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl tracking-tight">Later Heaven palaces</h2>
        <p className="text-sm leading-relaxed text-muted">
          Bagua of the room — which phase occupies which sector. Fire lives south. Wood lives
          east and southeast. Your Peak is marked; that is looking, not the sitting map.
        </p>
        <ul className="flex flex-col">
          {CARDINALS.map((d) => {
            const peakOn = d.key === fs.facing;
            const officeOn = d.key === fs.officeFacing && !peakOn;
            return (
              <li
                key={d.key}
                className={cn(
                  "flex items-baseline justify-between gap-3 border-b border-border py-2.5",
                  peakOn && "bg-surface px-3",
                  officeOn && "px-3",
                )}
              >
                <span className="text-sm">
                  <span className="han mr-2 text-muted">{d.gua.han}</span>
                  {d.label}
                </span>
                <span className="shrink-0 text-sm text-muted">
                  {peakOn
                    ? "Your Peak · 帝旺"
                    : officeOn
                      ? "Your Office · 临官"
                      : `${ELEMENT_LABEL[d.element]} · ${d.short}`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <BaguaMaterials />

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl tracking-tight">Same phases</h2>
        <p className="text-sm leading-relaxed text-muted">
          Peak, Ming Gua, and the room stay three maps. Each phase also lives in Theory, and
          has poems whose images sit with it. Not a survey of the building.
        </p>
        <PhaseLinkList
          items={[
            { element: stem.element, role: "Day Master · where you look" },
            { element: kua.element, role: "Ming Gua · where you sit" },
            { element: yong.element, role: "Useful god · the room" },
          ]}
        />
        <PoemsOfPhase element={yong.element} limit={2} links={false} />
      </section>

      <p className="text-center">
        <Button asChild variant="ghost">
          <Link to="/cast" search={{ id: me.id, me: true, relation: "self" }}>
            Change the date
          </Link>
        </Button>
      </p>

      <p className="text-xs leading-relaxed text-subtle">
        Peak is the twelve-stage map of the Day Master. Ming Gua is Eight Mansions from the
        solar year. The room is Yong Shen. Organs live on Body. Flying Stars are not this
        page. Nothing here guarantees wealth, health, or a romance.
      </p>
    </article>
  );
}

function FengShuiGate() {
  return (
    <article className="flex flex-col gap-4">
      <PageHeader
        kicker="Feng Shui"
        title="Feng Shui"
        lede="Facing and colours are assigned from your Day Master — not a catalogue of the ten stems. Enter a birth date and choose a city. We do not survey a building. We calculate your element, then project Peak, sitting, and room climate onto a north-up diagram."
      />
      <BirthForm forceSelf asMe afterSave="fengshui" submitLabel="Calculate and open the house" />
    </article>
  );
}

function MingGuaPanel({ kua }: { kua: MingGua }) {
  const sit = kua.lucky[0]!;
  return (
    <section className="flex flex-col gap-4">
      <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Ming Gua · 命卦 · sit and sleep</p>
      <h2 className="font-serif text-3xl tracking-tight">
        Kua {kua.number} · {kua.group === "east" ? "East" : "West"} group
      </h2>
      <p className="text-[15px] leading-relaxed text-muted">
        <span className="han mr-1">{kua.han}</span>
        {kua.name} · {ELEMENT_LABEL[kua.element]}. From the solar year and sex — not the Day
        Master. The desk follows Peak and Sheng Qi. The bed follows Heavenly Doctor.
        Landform, doors, and missing corners are form school — not this map.
      </p>
      <div className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Sit toward · Sheng Qi</p>
        <p className="mt-1 font-serif text-2xl tracking-tight">{sit.label}</p>
        <p className="mt-1 text-sm text-muted">{sit.use}</p>
      </div>
      <ul className="flex flex-col">
        {kua.lucky.map((s) => (
          <li
            key={s.key}
            className="flex items-baseline justify-between gap-3 border-b border-border py-2.5"
          >
            <span className="text-sm">
              <span className="han mr-2 text-muted">{s.han}</span>
              {s.name}
            </span>
            <span className="shrink-0 text-sm text-muted">{s.label}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm leading-relaxed text-muted">
        {kua.lucky.map((s) => `${s.name}: ${s.use}`).join(" ")}
      </p>
      <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">
        Less favoured — classical names, not curses
      </p>
      <ul className="flex flex-col">
        {kua.unlucky.map((s) => (
          <li
            key={s.key}
            className="flex items-baseline justify-between gap-3 border-b border-border py-2.5"
          >
            <span className="text-sm">
              <span className="han mr-2 text-muted">{s.han}</span>
              {s.name}
            </span>
            <span className="shrink-0 text-sm text-muted">{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RoomPanel({
  name,
  kind,
  self,
  useful,
  method,
  reason,
  avoid,
}: {
  name: string;
  kind: string;
  self: Element;
  useful: Element;
  method: string;
  reason: string;
  avoid: Element;
}) {
  const room = ELEMENT_FENG[useful];
  const same = self === useful;
  const bridge = mediator(avoid, useful);
  const hostile = ELEMENT_FENG[avoid];
  return (
    <section className="flex flex-col gap-4">
      <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">
        Yong Shen · 用神 · the room · {method}
      </p>
      <h2 className="font-serif text-3xl tracking-tight">
        {same ? `${name}, the self is already the climate` : `Occupy ${room.facingLabel.toLowerCase()}`}
      </h2>
      <p className="text-[15px] leading-relaxed text-muted">{reason}</p>
      <p className="text-sm leading-relaxed text-muted">
        Paint, furniture and light follow {ELEMENT_LABEL[useful]}, not the Day Master. {room.note}
      </p>
      <ColorRow chips={room.colors} />
      <dl className="flex flex-col gap-3 text-sm">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-subtle">Materials</dt>
          <dd className="mt-1 leading-relaxed text-muted">{room.materials}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-subtle">Geometry</dt>
          <dd className="mt-1 leading-relaxed text-muted">{room.geometry}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-subtle">Work and practice</dt>
          <dd className="mt-1 leading-relaxed text-muted">
            {room.work} {room.practice}
          </dd>
        </div>
      </dl>
      {bridge && (
        <div className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
          <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">If the room is already hostile</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Do not dump {ELEMENT_LABEL[useful].toLowerCase()} into a{" "}
            {ELEMENT_LABEL[avoid].toLowerCase()} bedroom — {hostile.note} {ELEMENT_LABEL[avoid]}{" "}
            melts or crushes the useful god. First put {ELEMENT_LABEL[bridge].toLowerCase()} on the
            walls ({ELEMENT_FENG[bridge].colors.map((c) => c.name.toLowerCase()).join(", ")}). It
            spends the attack and feeds what you actually need.
          </p>
          <ColorRow chips={ELEMENT_FENG[bridge].colors} />
        </div>
      )}
      {kind === "strong" && !same && (
        <p className="text-sm leading-relaxed text-muted">
          The Day Master is already loud. More of {ELEMENT_LABEL[self].toLowerCase()} overheats
          the house. Favour the useful god.
        </p>
      )}
      {kind === "weak" && (
        <p className="text-sm leading-relaxed text-muted">
          The Day Master is thin. Parent colour, Peak facing and the sitting direction above
          are fuel, not decoration.
        </p>
      )}
    </section>
  );
}

function BaguaMaterials() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-serif text-2xl tracking-tight">Phase, room, stuff</h2>
      <p className="text-sm leading-relaxed text-muted">
        A lamp in the south is Fire. A stone bowl in the southwest is Earth. You do not need
        to paint the house.
      </p>
      <ul className="flex flex-col gap-3">
        {(Object.keys(ELEMENT_FENG) as Element[]).map((el) => {
          const e = ELEMENT_FENG[el];
          return (
            <li key={el} className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
              <p className="font-medium">
                {ELEMENT_LABEL[el]}
                <span className="ml-2 text-sm font-normal text-muted">{e.facingLabel}</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {e.colors.map((c) => c.name).join(", ")}. {e.geometry} {e.materials}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ColorRow({ chips, dark }: { chips: ColorChip[]; dark?: boolean }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {chips.map((c) => (
        <li
          key={c.name}
          className={
            dark
              ? "flex items-center gap-2 rounded-full bg-paper-fg/8 px-3 py-1.5 text-sm"
              : "flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1.5 text-sm shadow-[var(--shadow-border)]"
          }
        >
          <span
            className="size-3.5 rounded-full shadow-[var(--shadow-border)]"
            style={{ background: c.swatch }}
            aria-hidden
          />
          {c.name}
        </li>
      ))}
    </ul>
  );
}
