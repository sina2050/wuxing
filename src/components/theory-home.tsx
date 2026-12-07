import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PoemsOfPhase } from "@/components/phase-links";
import { WuXingCycle } from "@/components/element-ring";
import { useClientNow } from "@/components/now-card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { jieCalendar, cityFromBirth, chartOfNow } from "@/lib/bazi/almanac";
import { liChunOf } from "@/lib/bazi/astronomy";
import { calculateChart } from "@/lib/bazi/chart";
import {
  BRANCHES,
  ELEMENT_HAN,
  ELEMENT_LABEL,
  ELEMENT_VECTOR,
  ELEMENTS,
  HIDDEN_STEMS,
  HOUR_RANGES,
  JIE_TERMS,
  KE,
  parentOf,
  SHENG,
  STEMS,
  TEN_GODS,
  branchOf,
  stemOf,
} from "@/lib/bazi/constants";
import { DAY_MASTER, ELEMENT_PSYCHE } from "@/lib/bazi/copy";
import { useMe } from "@/lib/store";

const TOC = [
  { id: "what", label: "What this is" },
  { id: "calendars", label: "Calendars" },
  { id: "phases", label: "Five phases" },
  { id: "cycles", label: "Cycles" },
  { id: "stems", label: "Stems" },
  { id: "branches", label: "Branches" },
  { id: "pillars", label: "Four pillars" },
  { id: "solar", label: "Solar time" },
  { id: "hidden", label: "Hidden stems" },
  { id: "yong", label: "Useful god" },
  { id: "body", label: "Body" },
  { id: "gods", label: "Ten gods" },
  { id: "bonds", label: "Bonds" },
  { id: "people", label: "People" },
] as const;

const PHASES: {
  el: (typeof ELEMENTS)[number];
  yang: string;
  yin: string;
  season: string;
  mind: string;
  work: string;
}[] = [
  {
    el: "wood",
    yang: "Jia — the trunk. Grows in one direction. Pioneer, not vine.",
    yin: "Yi — the vine. Reaches by winding. Diplomacy, flowers, the long way around the wall.",
    season: "Spring. East. Tendons, eyes, the sides of the body.",
    mind: "Vision, benevolence, a pioneer’s nerve. You decide first and explain later.",
    work: "Founding, directing, the architecture of systems — anything that must be started rather than maintained.",
  },
  {
    el: "fire",
    yang: "Bing — the sun. Illuminates whatever it faces. Heat is the job.",
    yin: "Ding — the lamp. Small, precise, able to stay lit in a closed room.",
    season: "Summer. South. Heart, small intestine, circulation, sleep.",
    mind: "Enthusiasm, ethics, public warmth. Collapse looks like ash — apathy after over-burn.",
    work: "Performance, teaching, media, leadership that works by radiance rather than fear.",
  },
  {
    el: "earth",
    yang: "Wu — the mountain. People lean. It does not move because moving would drop them.",
    yin: "Ji — the field. Grows other people’s lives in its soil. Nurture is the talent and the trap.",
    season: "The four transitions. Centre. Spleen, stomach, digestion of food and of events.",
    mind: "Duty, reliability, a long memory for what was promised. Worry as a form of love.",
    work: "Institutions, land, logistics, care — holding what others build on.",
  },
  {
    el: "metal",
    yang: "Geng — the ore, the blade. Exists to cut what is rotten and keep what is true.",
    yin: "Xin — the jewel. Precision, taste, the small perfect thing. Rather rare than loud.",
    season: "Autumn. West. Lungs, large intestine, skin, the art of letting go.",
    mind: "Discipline, righteousness, a dry humour. Coldness is metal refusing to be melted for comfort.",
    work: "Law, surgery, audit, engineering — any work where a wrong cut costs lives or money.",
  },
  {
    el: "water",
    yang: "Ren — the flood, the ocean. Contains more than it shows. Wisdom as pressure under a calm surface.",
    yin: "Gui — dew, mist, the hidden spring. Arrives as weather, not as a monument.",
    season: "Winter. North. Kidneys, bladder, bones, the will.",
    mind: "Strategy, diplomacy, deep time. Intuition is the native tongue. Paranoia is the ocean imagining every shore as a net.",
    work: "Intelligence, research, night work, living systems — anything that moves in the dark.",
  },
];

const GOVERN: Record<(typeof ELEMENTS)[number], { verb: string; feel: string }> = {
  wood: { verb: "breaks", feel: "roots through locked ground" },
  fire: { verb: "melts", feel: "refines what is rigid, and can scorch it" },
  earth: { verb: "dams", feel: "smothers a tide, gives it a bank" },
  metal: { verb: "cuts", feel: "sharpens a tree into a beam, or wounds a sapling" },
  water: { verb: "cools", feel: "tempers a blaze, and can put the hearth out" },
};

const PHASE_ART: Record<(typeof ELEMENTS)[number], string> = {
  wood: "/art/wood.jpg",
  fire: "/art/fire.jpg",
  earth: "/art/earth.jpg",
  metal: "/art/metal.jpg",
  water: "/art/water.jpg",
};

export function TheoryHome() {
  const me = useMe();
  const now = useClientNow();

  return (
    <article className="flex flex-col gap-14">
      <PageHeader
        kicker="Theory"
        title={
          <>
            Five phases.
            <br />
            Four pillars.
          </>
        }
        lede="A birth is a climate, not a fortune cookie. This primer is the whole map: the five moving phases, the eight characters, solar time, the useful god, and how two charts speak to each other — as family, as a colleague or a boss, as a crush."
      />

      <p className="text-sm leading-relaxed text-muted">
        The day itself is{" "}
        <Link to="/" className="no-print inline-flex min-h-12 items-center text-fg underline-offset-2 hover:underline">
          Today
        </Link>
        <span className="hidden print:inline">Today</span>
        : today's pillars, the element of the day, and the poem of the day.
      </p>

      <nav
        aria-label="On this page"
        className="z-30 -mx-4 grid grid-cols-5 gap-1 bg-bg/92 px-4 py-1.5 sm:sticky sm:top-0 sm:-mx-6 sm:gap-1.5 sm:px-6 sm:py-2"
      >
        {TOC.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="flex h-11 items-center justify-center rounded-md bg-surface-2 px-0.5 text-center text-[10px] leading-tight text-muted shadow-[var(--shadow-border)] hover:text-fg sm:h-12 sm:px-1 sm:text-xs"
          >
            {t.label}
          </a>
        ))}
      </nav>

      <section id="what" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Orientation</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">What this is — and is not</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Wu Xing (五行) is not five lumps of stuff. It is five ways Qi moves through time:
          expansion, blaze, settling, contraction, gathering. BaZi (八字, Four Pillars of
          Destiny) maps a birth onto that motion using the Sun, not the Moon.
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          This is not the folk lunar zodiac. It is not Chinese New Year. It is not “you are
          a Dragon, therefore…”. The animal most people quote as “their sign” is only the
          year branch — one of eight characters. Two people born in the same calendar year
          can be opposite weathers, because the month commands the climate of the whole map.
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          The year in BaZi begins when the Sun reaches 315° of ecliptic longitude — Li Chun,
          Start of Spring, around 3–5 February. A child born in late January still belongs
          to the previous solar year. Clock time is converted to true local solar time.
          Daylight saving is stripped. The hour is a two-hour branch.
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          The chart is an energetic model. It names currents in body, work, and the people
          you stand next to. It does not abolish character. Behaviour still writes the year.
        </p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          {me ? (
            <Button asChild>
              <Link to="/people">
                Open saved people
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to="/cast" search={{ me: true, relation: "self" }}>
                Save your chart
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          )}
        </div>
      </section>

      <ThreeCalendars />

      <section id="phases" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Wu Xing · 五行</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">The five moving phases</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Each phase has a direction, a season, a pair of organs (Zang-Fu, from the Huangdi
          Neijing tradition), a mind, and a pathology when it floods or dries. Each also
          splits into Yang (expansive, outer, firm) and Yin (receptive, inner, pliant) —
          ten heavenly stems in all.
        </p>
        <ul className="mt-1 flex flex-col gap-4">
          {PHASES.map((p) => (
            <li key={p.el} id={`phase-${p.el}`} className="scroll-mt-28 overflow-hidden rounded-xl bg-surface shadow-[var(--shadow-border)]">
              <img
                src={PHASE_ART[p.el]}
                alt={`${ELEMENT_LABEL[p.el]} ink painting. ${ELEMENT_VECTOR[p.el]}.`}
                width={640}
                height={640}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="px-4 py-4">
              <p className="font-medium">
                <span className="han mr-2 text-lg">{ELEMENT_HAN[p.el]}</span>
                {ELEMENT_LABEL[p.el]}
                <span className="ml-2 text-sm font-normal text-muted">{ELEMENT_VECTOR[p.el]}</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{p.yang}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{p.yin}</p>
              <p className="mt-3 text-sm leading-relaxed text-subtle">
                {p.season} · {ELEMENT_PSYCHE[p.el].organ}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.mind}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.work}</p>
              <p className="mt-3 text-sm leading-relaxed text-subtle">
                Excess: {ELEMENT_PSYCHE[p.el].excess} Deficit: {ELEMENT_PSYCHE[p.el].deficit}
              </p>
              <PoemsOfPhase element={p.el} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="cycles" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Five closed cycles</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">How the phases talk</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Nothing in the chart is read alone. Two people, two pillars, two years — always a
          current. The outer pentagon is who feeds whom. The inner star is who has power
          over whom. Both run at once.
        </p>

        <div className="mx-auto w-full max-w-sm text-muted">
          <WuXingCycle />
          <p className="mt-3 text-center text-sm leading-relaxed text-subtle">
            Outer line: feeds — strengthens the next. Star: governs — has power over the next.
          </p>
        </div>

        <ul className="flex flex-col gap-3">
          {ELEMENTS.map((e) => {
            const child = SHENG[e];
            const parent = parentOf(e);
            const target = KE[e];
            const ruler = ELEMENTS.find((x) => KE[x] === e)!;
            const power = GOVERN[e];
            const ruled = GOVERN[ruler];
            return (
              <li key={e} className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
                <p className="font-medium">
                  <span className="han mr-2 text-lg">{ELEMENT_HAN[e]}</span>
                  {ELEMENT_LABEL[e]}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Fed by {ELEMENT_LABEL[parent]}. Strengthens {ELEMENT_LABEL[child]} — and{" "}
                  {ELEMENT_LABEL[child]} drains it.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Has power over {ELEMENT_LABEL[target]}: {power.verb} — {power.feel}.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {ELEMENT_LABEL[ruler]} has power over it: {ruled.verb}.
                </p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-1 flex flex-col gap-5">
          <Fact title="Generating · Sheng 相生">
            Parent feeds child. Wood feeds Fire, Fire makes Earth (ash), Earth bears Metal,
            Metal condenses Water, Water feeds Wood. In a house this is fuel, cover, the
            teacher who opens a door. Unpaid, it is exhaustion: the parent empties, the
            child only consumes.
          </Fact>
          <Fact title="Weakening · Xie 相洩">
            The child spends the parent. Fire drains Wood. Useful when the parent is too
            strong — a leak that saves the dam. A problem when the parent is already thin.
            In work, a junior who uses up a senior’s air. In love, a partner who only
            receives.
          </Fact>
          <Fact title="Controlling · Ke 相克">
            Necessary government. Wood breaks Earth, Earth dams Water, Water cools Fire,
            Fire melts Metal, Metal cuts Wood. A boss, a surgeon, a deadline, a parent who
            gives the tree a shape. Craft when the cut is measured. The same arrow, used
            well, is rank.
          </Fact>
          <Fact title="Over-control · Cheng 相乘">
            The same arrow, too much. The controller is inflated or the target is weak.
            Conquest, not craft. A superior who cannot leave the office at the door. A
            metal stem on a sapling. The chart will show this as friction, not as fate.
          </Fact>
          <Fact title="Insult · Wu 相侮">
            The target strikes back. Hard Wood blunts a weak blade. A subordinate who has
            grown larger than the office. Water that has become a flood and washes the dam
            away. In a family this is the child who governs the parent; in a firm, the
            deputy who has become the weather.
          </Fact>
        </dl>
        <p className="text-sm leading-relaxed text-subtle">
          A reading names which current is loud between two Day Masters — then whether that
          current is medicine or weather you cannot leave.
        </p>
      </section>

      <section id="stems" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Tian Gan · 天干</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Ten heavenly stems</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Heaven is the weather of the day. Ten stems: five phases, each in Yang and Yin.
          The Day Master — the stem of the day pillar — is the self. Everything else in the
          chart is named relative to that stem. That is why two people with the same year
          animal can live opposite lives. Hanzi on this map are the classical forms used in
          BaZi (立春, 驚蟄), with pinyin and English beside them. Simplified social spellings
          are not a second system.
        </p>
        <ul className="flex flex-col gap-2">
          {STEMS.map((s) => {
            const dm = DAY_MASTER[s.key];
            return (
              <li key={s.key} className="rounded-xl bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
                <p className="font-medium">
                  <span className="han mr-2">{s.han}</span>
                  {s.name}
                  <span className="ml-2 text-sm font-normal text-muted">{s.image}</span>
                </p>
                {dm && <p className="mt-1 text-sm leading-relaxed text-muted">{dm.essence}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section id="branches" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Di Zhi · 地支</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Twelve earthly branches</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Earth is the vessel. Twelve branches, twelve animals, twelve double-hours, twelve
          solar months. A branch is not only an animal: it is a store of hidden stems, a
          season, and a palace (year = clan, day = marriage, hour = children). The animal
          of the year is the face you show the era. It is not the chart.
        </p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {BRANCHES.map((b) => (
            <li key={b.key} className="rounded-xl bg-surface px-3 py-3 shadow-[var(--shadow-border)]">
              <p className="font-medium">
                <span className="han mr-1.5">{b.han}</span>
                {b.animal}
              </p>
              <p className="mt-1 text-xs text-muted">
                {ELEMENT_LABEL[b.element]} · {b.polarity}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="pillars" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>BaZi · 八字</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Eight characters, four houses</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Each pillar is a stem on heaven and a branch on earth. Four times two is eight
          signs — the eight characters of a life. The day stem is the Day Master: who you
          are when no one is looking. The rest is climate around that self.
        </p>
        <ul className="mt-1 flex flex-col gap-4">
          <Pillar
            title="Year · 岁柱"
            body="Ancestry, the face you show the era, the weather of childhood. Grandparents, the clan, the social impression you cannot quite shake. The animal people quote lives here — and it is only one quarter of the map. In comparison, year branches show whether two public selves cooperate or collide."
          />
          <Pillar
            title="Month · 月柱"
            body="Parents, vocation, the season that trained you. The month’s branch commands the climate of the whole chart: a Jia Wood born in Mao (peak spring) is a forest; the same Jia born in You (autumn metal) is already being cut. Career ground lives here. Two people born the same calendar year can be opposite weathers because of this pillar alone."
          />
          <Pillar
            title="Day · 日柱"
            body="Consciousness and the marriage palace. Day stem = the self. Day branch = the house you build with a partner. A harmony between two day branches is a gift, not a guarantee. A clash here shows up as moves, repairs, and nights that will not settle. For a crush, this is the first palace to read — heat is not a house."
          />
          <Pillar
            title="Hour · 时柱"
            body="Children, craft, hidden motive, the late decades. The hour is a two-hour branch; Zi runs 23:00–01:00 solar, and a birth after 23:00 already belongs to the next day. Unknown birth time silences this pillar; the rest still speaks. In a family reading, the hour is the child palace — generating looks like teaching, controlling like too much blade on a sapling."
          />
        </ul>
      </section>

      <section id="solar" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Li Chun · 立春</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Solar time, not the moon</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Civil clocks follow time zones and daylight saving. The pillars follow the Sun.
          This app converts clock time using the longitude of the birth city and the
          equation of time, then strips daylight saving, to reach true local solar time.
          The chart page prints the three pieces — zone, longitude, equation of time — so
          the conversion can be checked. A civil 00:30 is not automatically the Rat hour:
          the day flips at 23:00 solar, not at midnight on the wall clock.
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          The year changes at Li Chun — the Sun at 315°, around 3–5 February. Not 1 January.
          Not the lunar festival. Month stems use the Five Tigers rule from the year stem;
          hour stems use the Five Rats rule from the day stem. The day is a continuous
          sixty-day Jia-Zi cycle computed from the Julian day number. New day in Zi Ping
          BaZi begins at 23:00 solar, with the Rat hour — not at midnight.
        </p>
        <h3 className="mt-2 font-serif text-2xl tracking-tight">Twelve Jie that open the months</h3>
        <p className="text-[15px] leading-relaxed text-muted">
          Months do not follow calendar days. They follow twelve major solar terms (Jie).
          Tiger opens at Li Chun; Rabbit at Insects Awaken; and so on around the ecliptic.
          Dates below are this solar year. The highlighted row is the climate you are in.
        </p>
        <JieYearList now={now} me={me} />
        <h3 className="mt-4 font-serif text-2xl tracking-tight">Twelve double-hours</h3>
        <ul className="flex flex-col gap-1.5 text-sm">
          {HOUR_RANGES.map((h) => {
            const b = branchOf(h.branch);
            return (
              <li
                key={h.branch}
                className="flex items-baseline justify-between gap-3 border-b border-border py-2"
              >
                <span>
                  <span className="han mr-2 text-muted">{b.han}</span>
                  {b.animal}
                </span>
                <span className="tabular-nums text-muted">{h.label}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="hidden" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Cang Gan · 藏干</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Hidden stems, roots, twelve stages</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Each earthly branch is a vessel. Inside it sit hidden heavenly stems — primary
          (Ben Qi), middle (Zhong Qi), residual (Yu Qi). A surface stem that also appears
          hidden is rooted (Tong Gen): it can take form. Without a root it is floating (Fu
          Shen) — a talent that does not quite land. This is why simply counting elements
          on the surface of a chart is not a reading.
        </p>
        <CangGanList />
        <p className="text-[15px] leading-relaxed text-muted">
          Twelve life stages then grade how alive a stem is in a given branch: Birth, Bath,
          Attire, Office, Peak, Decline, Sickness, Death, Grave, Extinct, Womb, Nourish.
          Yang stems walk the cycle forward; Yin stems walk it backward. A Day Master at
          Peak in the month is a different person from the same Day Master at Grave.
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          Combinations and clashes are the large weather of a life. Five stem combinations
          bind opposite polarities (Jia–Ji to Earth, Yi–Geng to Metal, Bing–Xin to Water,
          Ding–Ren to Wood, Wu–Gui to Fire) and transform only if the month supports the
          result. Six branch harmonies, six harms, three punishments, four triple frames,
          and six clashes (Rat–Horse, Ox–Goat, Tiger–Monkey, Rabbit–Rooster, Dragon–Dog,
          Snake–Pig) name contracts, moves, and the private house. A combination transforms
          only when the month commands the result.
        </p>
      </section>

      <section id="yong" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Yong Shen · 用神</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">The useful god</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Hermeneutics does not start by counting. It starts by asking what restores the
          chart. That restoring element is the useful god — Yong Shen. It is the most
          important single name on a map.
        </p>
        <dl className="flex flex-col gap-4">
          <Fact title="Climate · Tiao Hou">
            Deep winter needs Bing Fire to thaw. High summer needs Water to cool. A chart
            born in a locked season is first a problem of weather, not of character. Put
            the missing season back in the life: a practice, a city, a person who carries
            that element.
          </Fact>
          <Fact title="Support and drain · Fu Yi">
            A weak Day Master is fed by Resource and Peers. A strong one is drained by
            Output, Wealth, or Authority. The same Metal that wounds a sapling is the
            chisel that turns a spring forest into a beam — rank, not injury.
          </Fact>
          <Fact title="The bridge · Tong Guan">
            A war between two camps is bridged. Water between Metal and Wood. Wood between
            Water and Fire. Earth between Fire and Metal. In a couple, the bridge is often
            a third practice — a table, a child, a craft — not a referee.
          </Fact>
          <Fact title="Following · Cong Ge">
            In extreme one-sided charts the self follows the current instead of being
            rescued. The useful god then is the current itself. Fighting it is the injury.
          </Fact>
        </dl>
        <p className="text-[15px] leading-relaxed text-muted">
          When you compare two people, ask whether each Day Master is the other’s useful
          god. Mutual medicine is rare and worth keeping. Attraction without nutrition is
          common and still needs a third element.{" "}
          <Link to="/fengshui" className="text-fg underline-offset-2 hover:underline">
            Feng Shui
          </Link>{" "}
          maps the useful god onto rooms.{" "}
          <Link to="/health" className="text-fg underline-offset-2 hover:underline">
            Body
          </Link>{" "}
          maps it onto organs — heat, cold, the pelvis as cooler or kiln.
        </p>
      </section>

      <section id="body" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Body</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">The chart as a body climate</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Destiny reading names character. Medical BaZi names viscera. Same pillars, different
          question: which organ is overloaded, which is the useful god, is the house hot or
          cold, does the day branch cool the pelvis or fire it.
        </p>
        <dl className="flex flex-col gap-4">
          <Fact title="Branches weigh more than stems">
            Earthly branches are sixty to seventy percent of the medical weight: organs,
            deep tissue, Jing, the house you actually live in. Heavenly stems are the
            surface — symptoms, face, the story you tell. A loud stem with no root is a
            complaint without a viscus.
          </Fact>
          <Fact title="Yin, Yang, and the earth buffer">
            Wood and Fire are Yang: expansion, heat, up and out. Metal and Water are Yin:
            compression, cooling, a well. Earth sits between as a buffer, and it is not one
            weather — Ox and Dragon are cold-damp cisterns; Goat and Dog are warm-dry kilns.
            An extreme hot chart dries Yin fluids and loads the heart. An extreme cold chart
            pools, coagulates, and slows conception.
          </Fact>
          <Fact title="Strong charts collapse late">
            High reserve lets a person work through the first signals. The cliff looks
            sudden (stroke, a heart that was compensating for years). Thin charts complain
            early and, paradoxically, are often safer: they lie down.
          </Fact>
          <Fact title="The loud organ is not the sick one">
            Dominant Wood attacking thin Earth is acid in the stomach whose root is the
            liver. Cutting the pouch does not end the war. Fire is the bridge: it spends
            the tree and feeds the field. The Body tab names this when the shares say so.
          </Fact>
          <Fact title="Day branch is the lower house">
            Stems are chest and face. The day branch is pelvis, hips, knees, reproduction,
            the spouse palace — intimate weather and Jing share a gate. Monkey or Rooster
            there is Metal cooling — an air-conditioner in a hot chart. Snake or Horse there
            is a kiln.
          </Fact>
          <Fact title="Triple frames are weather events">
            Tiger–Horse–Dog is a Fire explosion that dries Water and Metal together. Monkey–Rat–Dragon is a flood that puts the hearth out. A luck pillar that completes a
            natal pair can switch the organ weather on for a decade. Not a diagnosis — a
            season. Never a percentage chance of surgery.
          </Fact>
          <Fact title="Bing Fire, the sun">
            Yang within Yang: light, heat, the heart, the face, the shoulders. The sun does
            not choose who it illuminates, and stands alone in the sky. Excess is burnout
            and a pulse that will not rest. Combined with Xin it becomes Water — personal
            brightness offered as seed. The Body tab shows this only if Bing is actually
            yours.
          </Fact>
        </dl>
        <p className="text-[15px] leading-relaxed text-muted">
          The five stem combinations are medical weather when both stems sit in the chart:
          Jia–Ji toward Earth (the sprout takes soil), Yi–Geng toward Metal (the vine takes
          a trellis), Bing–Xin toward Water (flower into seed), Ding–Ren toward Wood, Wu–Gui
          toward Fire. This era's climate is Fire-heavy; Jing and Water are the scarce
          resource, and the day branch is where that shows first. Hetu numbers and pulse
          palpation belong to the clinic, not this map. Geography still matters: a hot chart
          on the equator is not the same chart in the north.
        </p>
        <p className="text-sm leading-relaxed text-subtle">
          <Link to="/health" className="text-fg underline-offset-2 hover:underline">
            Body
          </Link>{" "}
          reads your saved chart. It will not invent Yin Fire for you.
        </p>
      </section>

      <section id="gods" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Shi Shen · 十神</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Ten gods — names from the self</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Every other stem is named from the Day Master. Same element: Friend or Rob Wealth
          (peers). What you produce: Eating God or Hurting Officer (output, voice, talent).
          What you control: Indirect or Direct Wealth. What controls you: Seven Killings or
          Direct Officer (authority, the boss, the law). What feeds you: Indirect or Direct
          Resource (study, mother, cover).
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          Comparison uses these names. A boss who arrives as Direct Officer is structure. A
          boss who arrives as Seven Killings is weather. A boss who arrives as Rob Wealth is
          a rival with a title. A crush who arrives as Wealth is structured desire. A crush
          who arrives as useful god is medicine. A crush who arrives as neither is heat —
          and heat still needs a house.
        </p>
        <ul className="mt-1 flex flex-col gap-2">
          {Object.values(TEN_GODS).map((g) => (
            <li key={g.han} className="flex items-baseline justify-between gap-3 border-b border-border py-2 text-sm">
              <span>
                <span className="han mr-2 text-muted">{g.han}</span>
                {g.name}
              </span>
              <span className="text-muted">{g.group}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="bonds" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>Two charts</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">How a bond is read</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Save yourself first. Then save the other person under the circle that is actually
          true: family, work, or romance. Compare names the current between two Day Masters
          — generating, controlling, or the same metal — then the year animals, the marriage
          palaces, and whether each one carries the other’s useful god. It is not a fourth
          room in the app: it opens from the person you saved.
        </p>
        <ul className="flex flex-col gap-4">
          <Pillar
            title="Family"
            body="Partner, child, parent, sibling. The year is the clan; the month is the first climate and the parents; the day is the marriage house; the hour is the child. Generating currents look like teaching and cover. Controlling currents look like too much government. A parent who is Resource still feeds you. A parent who is Officer was a government. Adult life is allowed to choose a different season."
          />
          <Pillar
            title="Work — colleague or boss"
            body="A colleague is a peer: who generates, who drains, who cuts, who competes for the same air. Two of the same element in one office should split domains. A boss sits in the authority current. If you are already weak, that office will feel like weather you cannot leave. If you are strong, the same current is the blade that gives you rank. A generating boss is a teacher. A peer boss is a rival with a title."
          />
          <Pillar
            title="Romance — a crush or a beginning"
            body="Read wealth and officer gods, then the day-branch palace. If they are your wealth, desire is structured. If they are your useful god, the pull is medicine. If the day branches already clash, attraction is real and the house already argues — do not confuse intensity with a home. If neither wealth nor useful god, the spark still needs a third element: a shared practice, not only nights."
          />
        </ul>
        <p className="text-[15px] leading-relaxed text-muted">
          A score in this app is a reading of currents, not a promise. Metal cutting Wood is
          traumatic when Wood is a sapling and necessary when Wood is a spring forest. The
          same pair, different month, different verdict. That is the whole method.
        </p>
      </section>

      <section id="people" className="flex scroll-mt-28 flex-col gap-4">
        <Kicker>On this device</Kicker>
        <h2 className="font-serif text-3xl tracking-tight">Yourself, then the house</h2>
        <p className="text-[15px] leading-relaxed text-muted">
          Charts are saved on this device under People — not on a server. First save
          yourself (relation: You). Then add the circles that actually govern a life:
        </p>
        <ol className="flex list-decimal flex-col gap-3 pl-5 text-[15px] leading-relaxed text-muted">
          <li>
            <span className="font-medium text-fg">Family.</span> Partner, child, parent,
            sibling. The house. Compare from You against each of them.
          </li>
          <li>
            <span className="font-medium text-fg">Work.</span> A colleague beside you, or a
            boss above you. Authority gods decide whether the office feeds or crushes.
          </li>
          <li>
            <span className="font-medium text-fg">Romance.</span> A crush, or a
            beginning. Wealth, officer, day-branch weather.
          </li>
        </ol>
        <p className="text-[15px] leading-relaxed text-muted">
          Date and city are enough to cast the year, month, and day. Birth time refines the
          hour pillar. Sex is used only for the direction of ten-year luck cycles. You can
          edit or remove anyone later. Tap Compare on a person to read You against that
          life — the prose changes with the circle.
        </p>
      </section>

      <div className="flex flex-col gap-2">
        {me ? (
          <Button asChild size="lg">
            <Link to="/people">
              Open saved people
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : (
          <Button asChild size="lg">
            <Link to="/cast" search={{ me: true, relation: "self" }}>
              Save your chart
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button asChild variant="outline">
            <Link to="/cast" search={{ relation: "partner" }}>
              Add family
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/cast" search={{ relation: "colleague" }}>
              Add a colleague
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/cast" search={{ relation: "crush" }}>
              Add a crush
            </Link>
          </Button>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-subtle">
        Body notes follow classical Zang-Fu correspondence from the Huangdi Neijing
        tradition. They are not medical advice. The chart is a map of currents, not a
        verdict.
      </p>
    </article>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{children}</p>;
}

function Fact({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-fg">{title}</dt>
      <dd className="mt-1 text-[15px] leading-relaxed text-muted">{children}</dd>
    </div>
  );
}

function Pillar({ title, body }: { title: string; body: string }) {
  return (
    <li className="rounded-xl bg-surface px-4 py-4 shadow-[var(--shadow-border)]">
      <p className="font-medium text-fg">{title}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
    </li>
  );
}

function JieYearList({ now, me }: { now: Date | null; me?: ReturnType<typeof useMe> }) {
  if (!now) {
    return (
      <ul className="flex flex-col gap-1.5 text-sm">
        {JIE_TERMS.map((j) => {
          const b = branchOf(j.branch);
          return (
            <li
              key={j.han}
              className="flex items-baseline justify-between gap-3 border-b border-border py-2"
            >
              <span>
                <span className="han mr-2 text-muted">{j.han}</span>
                {j.name}
              </span>
              <span className="shrink-0 text-muted">
                {b.animal} · {j.lon}°
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  const city = cityFromBirth(me?.birth);
  const moment = chartOfNow(now, city);
  const terms = jieCalendar(moment.solarYear);

  return (
    <ul className="flex flex-col">
      {terms.map((t) => {
        const current = t.lon === moment.jie.lon;
        const b = branchOf(t.branch);
        return (
          <li
            key={t.han}
            className={
              current
                ? "flex items-baseline justify-between gap-3 border-b border-border bg-surface px-3 py-2.5"
                : "flex items-baseline justify-between gap-3 border-b border-border py-2.5"
            }
          >
            <span className="text-sm">
              <span className="han mr-2 text-muted">{t.han}</span>
              {t.name}
              <span className="ml-2 text-muted">{b.animal}</span>
            </span>
            <span className="shrink-0 text-sm tabular-nums text-muted">
              {t.at.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

const ZAGREB_NOON = {
  time: "12:00",
  longitude: 15.9819,
  timeZone: "Europe/Zagreb",
  gender: "female" as const,
  placeName: "Zagreb, Croatia",
};

function ThreeCalendars() {
  const early = calculateChart({ ...ZAGREB_NOON, date: "2025-01-20" });
  const late = calculateChart({ ...ZAGREB_NOON, date: "2025-01-30" });
  const li = liChunOf(2025);
  const liLabel = li.toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Zagreb",
  });
  const earlyPillar = `${early.pillars.year.stem.han}${early.pillars.year.branch.han} ${early.pillars.year.branch.animal}`;
  const lateAnimal = late.pillars.year.branch.animal;
  const sameSolar = late.solarYear === early.solarYear;
  return (
    <section id="calendars" className="flex scroll-mt-28 flex-col gap-4">
      <Kicker>Three calendars · one birth</Kicker>
      <h2 className="font-serif text-3xl tracking-tight">20 January is not one year</h2>
      <p className="text-[15px] leading-relaxed text-muted">
        Noon in Zagreb, 2025. The animal a post calls “your sign” can disagree with the
        solar year branch. The chart uses only the solar one.
      </p>
      <ul className="flex flex-col gap-2">
        <li className="grid grid-cols-[6.5rem_1fr] gap-3 rounded-xl bg-surface px-3 py-3 shadow-[var(--shadow-border)]">
          <p className="text-xs uppercase tracking-[0.14em] text-subtle">Gregorian</p>
          <p className="text-sm leading-relaxed">1 January. Social posts already say 2025, often Snake.</p>
        </li>
        <li className="grid grid-cols-[6.5rem_1fr] gap-3 rounded-xl bg-surface px-3 py-3 shadow-[var(--shadow-border)]">
          <p className="text-xs uppercase tracking-[0.14em] text-subtle">Lunar</p>
          <p className="text-sm leading-relaxed">
            Chunjie 2025 fell on 29 January. On the 20th the folk animal is still last year’s.
          </p>
        </li>
        <li className="grid grid-cols-[6.5rem_1fr] gap-3 rounded-xl bg-paper px-3 py-3 text-paper-fg shadow-[var(--shadow-paper)]">
          <p className="text-xs uppercase tracking-[0.14em] text-paper-muted">Solar</p>
          <p className="text-sm leading-relaxed">
            Li Chun {liLabel}. Year pillar <span className="han">{early.pillars.year.stem.han}{early.pillars.year.branch.han}</span>{" "}
            {earlyPillar}. This is the chart.
          </p>
        </li>
      </ul>
      <p className="text-sm leading-relaxed text-muted">
        On 30 January the lunar year has turned. The solar pillar is still {lateAnimal}
        {sameSolar ? " — Li Chun has not arrived, so the chart has not turned." : "."} A folk
        animal is 1 of 8 characters. It is not a reading.
      </p>
    </section>
  );
}

function CangGanList() {
  const role: Record<string, string> = {
    ben: "Ben Qi",
    zhong: "Zhong Qi",
    yu: "Yu Qi",
  };
  return (
    <ul className="flex flex-col">
      {BRANCHES.map((b) => {
        const hidden = HIDDEN_STEMS[b.index] ?? [];
        return (
          <li key={b.key} className="border-b border-border py-2.5">
            <p className="text-sm font-medium">
              <span className="han mr-2 text-muted">{b.han}</span>
              {b.animal}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {hidden
                .map((h) => {
                  const s = stemOf(h.stem);
                  return `${s.han} ${s.name} · ${role[h.weight] ?? h.weight}`;
                })
                .join("  ·  ")}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
