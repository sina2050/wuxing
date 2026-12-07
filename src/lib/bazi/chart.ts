import {
  apparentSolarClock,
  equationOfTimeMinutes,
  findSolarTerm,
  julianDayNumber,
  liChunOf,
  monthBranchFromLongitude,
  sunLongitude,
  timeZoneOffsetMs,
  zonedCivilToUtc,
  addCalendarDays,
} from "./astronomy";
import {
  BRANCH_CLASHES,
  BRANCH_HARMONIES,
  BRANCH_HARMS,
  BRANCH_PUNISHMENTS,
  ELEMENTS,
  FIVE_RATS,
  FIVE_TIGERS,
  HIDDEN_STEMS,
  HIDDEN_WEIGHT_VALUE,
  JIE_TERMS,
  KE,
  SEASON_COMMAND,
  SELF_PUNISH_BRANCHES,
  SHENG,
  STEM_COMBINATIONS,
  SUMMER_MONTHS,
  TEN_GODS,
  TRIPLE_HARMONIES,
  WINTER_MONTHS,
  branchOf,
  controls,
  generates,
  growthStage,
  hourBranchFromSolar,
  parentOf,
  stemOf,
  tenGod,
  type Element,
  type HiddenWeight,
  type StemDef,
  type TenGodKey,
} from "./constants";
import { mingGuaOf, tongGuanElement, tongGuanReason, type MingGua } from "./fengshui";

export type Gender = "male" | "female";
export type TimeMode = "civil" | "solar";

export type BirthInput = {
  date: string;
  time: string | null;
  timeUnknown?: boolean;
  longitude: number;
  timeZone: string;
  timeMode?: TimeMode;
  gender: Gender;
  placeName: string;
};

export type HiddenStem = {
  stem: StemDef;
  weight: HiddenWeight;
  god: TenGodKey;
};

export type Pillar = {
  key: "year" | "month" | "day" | "hour";
  label: string;
  stem: StemDef;
  branch: ReturnType<typeof branchOf>;
  hidden: HiddenStem[];
  stage: ReturnType<typeof growthStage>;
  god: TenGodKey;
};

export type LuckCycle = {
  ageFrom: number;
  ageTo: number;
  yearFrom: number;
  yearTo: number;
  stem: StemDef;
  branch: ReturnType<typeof branchOf>;
  god: TenGodKey;
  element: Element;
};

export type Interaction = {
  kind: "combine" | "clash" | "harmony" | "triple" | "punish" | "harm";
  label: string;
  detail: string;
  pillars: string[];
};

export type StemRoot = {
  key: Pillar["key"];
  label: string;
  stemName: string;
  status: "rooted" | "floating";
  where: string;
};

export type StrengthKind = "strong" | "weak" | "balanced" | "follow";

export type Chart = {
  input: BirthInput;
  utcIso: string;
  solar: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    sunLongitude: number;
  };
  solarYear: number;
  liChunIso: string;
  jie: { name: string; han: string; lon: number };
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };
  dayMaster: StemDef;
  elements: Record<Element, number>;
  elementShare: Record<Element, number>;
  strength: {
    kind: StrengthKind;
    score: number;
    deLing: boolean;
    deDi: boolean;
    deShi: boolean;
    notes: string[];
  };
  yongShen: {
    element: Element;
    support: Element;
    avoid: Element;
    method: string;
    reason: string;
  };
  mingGua: MingGua;
  interactions: Interaction[];
  roots: StemRoot[];
  solarAudit: string;
  luck: {
    direction: "forward" | "reverse";
    startAgeYears: number;
    startAgeMonths: number;
    cycles: LuckCycle[];
  } | null;
  currentYear: {
    year: number;
    stem: StemDef;
    branch: ReturnType<typeof branchOf>;
    god: TenGodKey;
  };
  currentMonth: {
    stem: StemDef;
    branch: ReturnType<typeof branchOf>;
    god: TenGodKey;
  };
  transitNotes: string[];
};

function parseDate(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return { year: y!, month: m!, day: d! };
}

function parseTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return { hour: h ?? 12, minute: m ?? 0 };
}

function buildPillar(
  key: Pillar["key"],
  label: string,
  stemIndex: number,
  branchIndex: number,
  dayStem: number,
): Pillar {
  const stem = stemOf(stemIndex);
  const branch = branchOf(branchIndex);
  const hidden = (HIDDEN_STEMS[branchIndex] ?? []).map((h) => ({
    stem: stemOf(h.stem),
    weight: h.weight,
    god: tenGod(dayStem, h.stem),
  }));
  return {
    key,
    label,
    stem,
    branch,
    hidden,
    stage: growthStage(dayStem, branchIndex),
    god: tenGod(dayStem, stemIndex),
  };
}

function yearStemBranch(solarYear: number) {
  const stem = ((solarYear - 4) % 10 + 10) % 10;
  const branch = ((solarYear - 4) % 12 + 12) % 12;
  return { stem, branch };
}

function monthStemFromYear(yearStem: number, monthBranch: number) {
  const tigerStem = FIVE_TIGERS[yearStem]!;
  const monthIndex = (monthBranch - 2 + 12) % 12;
  return (tigerStem + monthIndex) % 10;
}

function dayStemBranch(year: number, month: number, day: number) {
  const jdn = julianDayNumber(year, month, day);
  const idx = (((jdn + 49) % 60) + 60) % 60;
  return { stem: idx % 10, branch: idx % 12, idx };
}

function emptyElements(): Record<Element, number> {
  return { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
}

function scoreElements(pillars: Pillar[]): Record<Element, number> {
  const scores = emptyElements();
  for (const p of pillars) {
    scores[p.stem.element] += 80;
    for (const h of p.hidden) {
      scores[h.stem.element] += HIDDEN_WEIGHT_VALUE[h.weight];
    }
  }
  return scores;
}

function shares(scores: Record<Element, number>): Record<Element, number> {
  const total = ELEMENTS.reduce((s, e) => s + scores[e], 0) || 1;
  const out = emptyElements();
  for (const e of ELEMENTS) out[e] = scores[e] / total;
  return out;
}

function assessStrength(chartPillars: Pillar[], dayMaster: StemDef, monthBranch: number) {
  const notes: string[] = [];
  const season = SEASON_COMMAND[monthBranch]!;
  const deLing = season === dayMaster.element;
  if (deLing) notes.push("得令 De Ling — in season: the month commands your element.");
  else if (generates(season, dayMaster.element)) notes.push("得令 De Ling — the month produces you. Seasonal support, not full command.");
  else if (controls(season, dayMaster.element)) notes.push("得令 De Ling — the month controls you. Seasonal pressure.");
  else if (generates(dayMaster.element, season)) notes.push("得令 De Ling — you produce the month. Seasonal drain.");
  else notes.push("得令 De Ling — the month is your wealth season. Output without rest.");

  const roots = chartPillars.flatMap((p) => p.hidden.filter((h) => h.stem.element === dayMaster.element));
  const deDi = roots.length > 0;
  if (deDi) notes.push(`得地 De Di — rooted: ${roots.length} hidden stem${roots.length > 1 ? "s" : ""} of your element in the branches.`);
  else notes.push("浮神 Fu Shen — floating: no root of your element in the branches. A surface stem without a warehouse.");

  const supportStems = chartPillars.filter(
    (p) => p.key !== "day" && (p.stem.element === dayMaster.element || generates(p.stem.element, dayMaster.element)),
  );
  const deShi = supportStems.length > 0;
  if (deShi) notes.push("得势 De Shi — helped from heaven: companion or resource stems on the surface.");
  else notes.push("得势 De Shi — no companion or resource stem on the other pillars.");

  let score = 40;
  if (deLing) score += 28;
  else if (generates(season, dayMaster.element)) score += 12;
  else if (controls(season, dayMaster.element)) score -= 14;
  else if (generates(dayMaster.element, season)) score -= 8;

  for (const r of roots) {
    score += r.weight === "ben" ? 14 : r.weight === "zhong" ? 8 : 4;
  }
  score += supportStems.length * 8;

  const monthStage = growthStage(dayMaster.index, monthBranch);
  score += monthStage.score - 5;

  score = Math.max(4, Math.min(96, score));

  const noRoot = !deDi && supportStems.length === 0;
  let kind: StrengthKind = "balanced";
  if (noRoot && (score <= 28 || score >= 78)) kind = "follow";
  else if (score >= 62) kind = "strong";
  else if (score <= 38) kind = "weak";

  return { kind, score, deLing, deDi, deShi, notes };
}

function pickYongShen(opts: {
  dayMaster: StemDef;
  monthBranch: number;
  kind: StrengthKind;
  elements: Record<Element, number>;
}): Chart["yongShen"] {
  const { dayMaster, monthBranch, kind, elements } = opts;
  const dm = dayMaster.element;
  const output = SHENG[dm];
  const wealth = KE[dm];
  const officer = ELEMENTS.find((e) => KE[e] === dm)!;
  const resource = parentOf(dm);
  const peer = dm;

  if (WINTER_MONTHS.has(monthBranch)) {
    return {
      element: "fire",
      support: dm === "fire" ? output : "wood",
      avoid: "water",
      method: "Climate (Tiao Hou)",
      reason:
        "Born in deep winter. Qi is frozen. Bing Fire — sunlight — thaws the chart before any other remedy. Wood is the fuel that keeps the fire alive.",
    };
  }
  if (SUMMER_MONTHS.has(monthBranch)) {
    return {
      element: "water",
      support: "metal",
      avoid: "fire",
      method: "Climate (Tiao Hou)",
      reason:
        "Born at the height of summer. The ground is scorched and Metal melts. Water cools and hydrates; Metal is the source that keeps the water coming.",
    };
  }

  if (kind === "follow") {
    const dominant = ELEMENTS.slice().sort((a, b) => elements[b] - elements[a])[0]!;
    return {
      element: dominant,
      support: SHENG[dominant],
      avoid: dm,
      method: "Follow (Cong Ge)",
      reason:
        "The Day Master is unrooted and the field is one-sided. Do not rescue the self — follow the dominant current and use it.",
    };
  }

  const war = tongGuanElement(elements);
  if (war) {
    return {
      element: war.element,
      support: war.controlled,
      avoid: war.controller,
      method: "Bridge (Tong Guan)",
      reason: tongGuanReason(war.controller, war.controlled, war.element),
    };
  }

  if (kind === "strong") {
    return {
      element: output,
      support: wealth,
      avoid: resource,
      method: "Support & suppress (Fu Yi)",
      reason: `A strong ${dayMaster.name} Day Master must be drained. Output (${ELEMENT_WORD[output]}) spends the surplus; Wealth (${ELEMENT_WORD[wealth]}) puts it to work. More Resource would overfeed you.`,
    };
  }

  if (kind === "weak") {
    return {
      element: resource,
      support: peer,
      avoid: officer,
      method: "Support & suppress (Fu Yi)",
      reason: `A weak ${dayMaster.name} Day Master needs feeding. Resource (${ELEMENT_WORD[resource]}) restores you; Peers stand with you. Authority would crush the remaining root.`,
    };
  }

  return {
    element: resource,
    support: output,
    avoid: officer,
    method: "Balance (Fu Yi)",
    reason: `The Day Master sits near the midline. Keep Resource (${ELEMENT_WORD[resource]}) close, spend through Output, and do not let Authority dominate.`,
  };
}

const ELEMENT_WORD: Record<Element, string> = {
  wood: "Wood",
  fire: "Fire",
  earth: "Earth",
  metal: "Metal",
  water: "Water",
};

function pairOf<T extends { a: number; b: number }>(table: T[], a: number, b: number): T | undefined {
  return table.find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
}

function findInteractions(pillars: Pillar[]): Interaction[] {
  const list: Interaction[] = [];
  const stems = pillars.map((p) => ({ p, i: p.stem.index }));
  const branches = pillars.map((p) => ({ p, i: p.branch.index }));
  const month = pillars.find((p) => p.key === "month");
  const monthEl = month ? SEASON_COMMAND[month.branch.index] : undefined;

  for (let a = 0; a < stems.length; a++) {
    for (let b = a + 1; b < stems.length; b++) {
      const combo = STEM_COMBINATIONS.find(
        (c) =>
          (c.a === stems[a]!.i && c.b === stems[b]!.i) ||
          (c.a === stems[b]!.i && c.b === stems[a]!.i),
      );
      if (combo) {
        const transforms = monthEl === combo.result;
        list.push({
          kind: "combine",
          label: combo.name,
          detail: transforms
            ? `${stems[a]!.p.label} and ${stems[b]!.p.label} stems bind. The month commands ${ELEMENT_WORD[combo.result]}, so the combination can transform.`
            : `${stems[a]!.p.label} and ${stems[b]!.p.label} stems bind. The month does not command ${ELEMENT_WORD[combo.result]}, so they hold without transforming.`,
          pillars: [stems[a]!.p.key, stems[b]!.p.key],
        });
      }
    }
  }

  for (let a = 0; a < branches.length; a++) {
    for (let b = a + 1; b < branches.length; b++) {
      const h = pairOf(BRANCH_HARMONIES, branches[a]!.i, branches[b]!.i);
      if (h) {
        list.push({
          kind: "harmony",
          label: h.name,
          detail: `${branches[a]!.p.label} and ${branches[b]!.p.label} branches form a six-harmony. Cooperation, binding contracts, allies.`,
          pillars: [branches[a]!.p.key, branches[b]!.p.key],
        });
      }
      const cl = pairOf(BRANCH_CLASHES, branches[a]!.i, branches[b]!.i);
      if (cl) {
        list.push({
          kind: "clash",
          label: cl.name,
          detail: `${branches[a]!.p.label} clashes ${branches[b]!.p.label}. Breaks, moves, a jolt in the house — weather, not a verdict.`,
          pillars: [branches[a]!.p.key, branches[b]!.p.key],
        });
      }
      const harm = pairOf(BRANCH_HARMS, branches[a]!.i, branches[b]!.i);
      if (harm) {
        list.push({
          kind: "harm",
          label: harm.name,
          detail: `${branches[a]!.p.label} and ${branches[b]!.p.label} harm each other. A quiet grinding: resentment, a small cut that does not announce itself.`,
          pillars: [branches[a]!.p.key, branches[b]!.p.key],
        });
      }
    }
  }

  const present = new Set(branches.map((b) => b.i));
  for (const t of TRIPLE_HARMONIES) {
    const hit = t.branches.filter((br) => present.has(br));
    if (hit.length >= 2) {
      const names = branches.filter((b) => hit.includes(b.i)).map((b) => b.p.label);
      list.push({
        kind: "triple",
        label: t.name,
        detail:
          hit.length === 3
            ? `Full ${ELEMENT_WORD[t.result]} frame. This element dominates the climate of the life.`
            : `Partial ${ELEMENT_WORD[t.result]} frame (${hit.length}/3). A luck or year pillar that completes it will surge this element.`,
        pillars: names.map((n) => branches.find((b) => b.p.label === n)!.p.key),
      });
    }
  }

  for (const set of BRANCH_PUNISHMENTS) {
    const hit = set.branches.filter((br) => present.has(br));
    const full = hit.length === set.branches.length;
    if (set.branches.length === 2 ? full : hit.length >= 2) {
      const involved = branches.filter((b) => hit.includes(b.i));
      list.push({
        kind: "punish",
        label: set.name,
        detail: full
          ? `${involved.map((b) => b.p.label).join(" and ")} complete this punishment. Internal friction — a pattern, not a sentence.`
          : `Partial ${set.name} (${hit.length}/${set.branches.length}). A transit that brings the missing branch can wake it.`,
        pillars: involved.map((b) => b.p.key),
      });
    }
  }

  const counts = new Map<number, typeof branches>();
  for (const b of branches) {
    const arr = counts.get(b.i) ?? [];
    arr.push(b);
    counts.set(b.i, arr);
  }
  for (const [idx, group] of counts) {
    if (group.length >= 2 && SELF_PUNISH_BRANCHES.has(idx)) {
      list.push({
        kind: "punish",
        label: `${group[0]!.p.branch.animal} self-punishment`,
        detail: `${group.map((g) => g.p.label).join(" and ")} repeat ${group[0]!.p.branch.animal}. The branch argues with itself.`,
        pillars: group.map((g) => g.p.key),
      });
    }
  }

  return list;
}

function stemRoots(pillars: Pillar[]): StemRoot[] {
  return pillars.map((p) => {
    const hits = pillars.filter((q) => q.hidden.some((h) => h.stem.element === p.stem.element));
    const exact = hits.some((q) => q.hidden.some((h) => h.stem.index === p.stem.index));
    const where = hits.map((q) => q.branch.animal);
    return {
      key: p.key,
      label: p.label,
      stemName: p.stem.name,
      status: hits.length > 0 ? "rooted" : "floating",
      where: hits.length
        ? `${exact ? "通根 Tong Gen" : "Rooted by element"} in ${where.join(", ")}`
        : "浮神 Fu Shen — floating, no warehouse",
    };
  });
}

function signMin(n: number): string {
  const r = Math.round(n);
  return r >= 0 ? `+${r}` : `${r}`;
}

function solarAuditOf(
  input: BirthInput,
  utc: Date,
  solar: { hour: number; minute: number },
): string {
  const solarLabel = `${String(solar.hour).padStart(2, "0")}:${String(solar.minute).padStart(2, "0")}`;
  if (input.timeMode === "solar") {
    return `Entered as solar time ${solarLabel}. Longitude and the equation of time were not applied again.`;
  }
  if (!input.time || input.timeUnknown) {
    return "Hour unknown. The solar clock and the hour pillar stay silent. Longitude is stored for when a time is added.";
  }
  const zoneMin = timeZoneOffsetMs(input.timeZone, utc) / 60000;
  const year = utc.getUTCFullYear();
  const jan = timeZoneOffsetMs(input.timeZone, new Date(Date.UTC(year, 0, 15, 12))) / 60000;
  const jul = timeZoneOffsetMs(input.timeZone, new Date(Date.UTC(year, 6, 15, 12))) / 60000;
  const lonMin = input.longitude * 4;
  const standard = Math.abs(jan - lonMin) <= Math.abs(jul - lonMin) ? jan : jul;
  const dst = Math.round(zoneMin) !== Math.round(standard);
  const eotMin = equationOfTimeMinutes(utc);
  const dstBit = dst ? ` Daylight is in the wall clock (standard ${signMin(standard)} min set aside).` : " No daylight offset on this clock.";
  return `Wall ${input.time} → sun ${solarLabel}. Zone ${signMin(zoneMin)} min.${dstBit} Longitude ${signMin(lonMin)} min. Equation of time ${signMin(eotMin)} min.`;
}

function transitAgainst(
  natal: Pillar[],
  stemIndex: number,
  branchIndex: number,
  label: string,
): string[] {
  const out: string[] = [];
  for (const p of natal) {
    const clash = pairOf(BRANCH_CLASHES, branchIndex, p.branch.index);
    if (clash) out.push(`${label} clashes the ${p.label.toLowerCase()} branch (${clash.name}).`);
    const harm = pairOf(BRANCH_HARMS, branchIndex, p.branch.index);
    if (harm) out.push(`${label} harms the ${p.label.toLowerCase()} branch (${harm.name}).`);
    const harmony = pairOf(BRANCH_HARMONIES, branchIndex, p.branch.index);
    if (harmony) out.push(`${label} harmonises the ${p.label.toLowerCase()} branch (${harmony.name}).`);
    const combo = STEM_COMBINATIONS.find(
      (c) =>
        (c.a === stemIndex && c.b === p.stem.index) || (c.b === stemIndex && c.a === p.stem.index),
    );
    if (combo) out.push(`${label} combines with the ${p.label.toLowerCase()} stem (${combo.name}).`);
  }
  return out;
}

function buildTransit(dayStem: number, natal: Pillar[], now = new Date()) {
  const y = now.getUTCFullYear();
  const li = liChunOf(y);
  const cy = now.getTime() >= li.getTime() ? y : y - 1;
  const cySB = yearStemBranch(cy);
  const lambda = sunLongitude(now);
  const mb = monthBranchFromLongitude(lambda);
  const ms = monthStemFromYear(cySB.stem, mb);
  const notes = [
    ...transitAgainst(natal, cySB.stem, cySB.branch, "This year"),
    ...transitAgainst(natal, ms, mb, "This month"),
  ];
  if (notes.length === 0) {
    notes.push("No clash, harm, harmony, or stem combination between this year or month and the natal pillars.");
  }
  return {
    currentYear: {
      year: cy,
      stem: stemOf(cySB.stem),
      branch: branchOf(cySB.branch),
      god: tenGod(dayStem, cySB.stem),
    },
    currentMonth: {
      stem: stemOf(ms),
      branch: branchOf(mb),
      god: tenGod(dayStem, ms),
    },
    transitNotes: notes.slice(0, 8),
  };
}

function jieInstant(gregYear: number, lon: number): Date {
  if (lon === 285) {
    // Minor Cold is in January of gregYear+1 relative to that year's Li Chun,
    // but findSolarTerm(Y, 285) already uses January of Y.
    return findSolarTerm(gregYear, 285);
  }
  return findSolarTerm(gregYear, lon);
}

function nextJieAfter(utc: Date): Date {
  const lambda = sunLongitude(utc);
  const branch = monthBranchFromLongitude(lambda);
  const term = JIE_TERMS.find((j) => j.branch === (branch + 1) % 12)!;
  const year = utc.getUTCFullYear();
  for (const y of [year - 1, year, year + 1, year + 2]) {
    const candidate = jieInstant(y, term.lon);
    if (candidate.getTime() > utc.getTime()) return candidate;
  }
  return jieInstant(year + 1, term.lon);
}

function prevJieBefore(utc: Date): Date {
  const lambda = sunLongitude(utc);
  const branch = monthBranchFromLongitude(lambda);
  const term = JIE_TERMS.find((j) => j.branch === branch)!;
  const year = utc.getUTCFullYear();
  let best: Date | null = null;
  for (const y of [year + 1, year, year - 1, year - 2]) {
    const candidate = jieInstant(y, term.lon);
    if (candidate.getTime() <= utc.getTime()) {
      if (!best || candidate.getTime() > best.getTime()) best = candidate;
    }
  }
  return best ?? jieInstant(year - 1, term.lon);
}


function buildLuck(
  gender: Gender,
  yearStem: number,
  monthStem: number,
  monthBranch: number,
  dayStem: number,
  utc: Date,
  birthYear: number,
): Chart["luck"] {
  const yangYear = yearStem % 2 === 0;
  const forward = gender === "male" ? yangYear : !yangYear;
  const target = forward ? nextJieAfter(utc) : prevJieBefore(utc);
  const days = Math.max(0, Math.abs(target.getTime() - utc.getTime()) / 86_400_000);
  const startAgeYears = Math.round((days / 3) * 10) / 10;
  const years = Math.floor(days / 3);
  const months = Math.round(((days / 3) % 1) * 12);

  const cycles: LuckCycle[] = [];
  for (let i = 0; i < 8; i++) {
    const step = (i + 1) * (forward ? 1 : -1);
    const s = (monthStem + step + 80) % 10;
    const b = (monthBranch + step + 96) % 12;
    const ageFrom = Math.max(0, years + i * 10);
    const yearFrom = birthYear + ageFrom;
    cycles.push({
      ageFrom,
      ageTo: ageFrom + 10,
      yearFrom,
      yearTo: yearFrom + 10,
      stem: stemOf(s),
      branch: branchOf(b),
      god: tenGod(dayStem, s),
      element: stemOf(s).element,
    });
  }
  return {
    direction: forward ? "forward" : "reverse",
    startAgeYears,
    startAgeMonths: months,
    cycles,
  };
}

export function calculateChart(input: BirthInput): Chart {
  const { year, month, day } = parseDate(input.date);
  const timeUnknown = Boolean(input.timeUnknown || !input.time);
  const { hour, minute } = timeUnknown ? { hour: 12, minute: 0 } : parseTime(input.time!);

  let utc: Date;
  let solar: ReturnType<typeof apparentSolarClock>;

  if (input.timeMode === "solar") {
    utc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
    solar = {
      year,
      month,
      day,
      hour,
      minute,
      second: 0,
      dayHours: hour + minute / 60,
    };
  } else {
    utc = zonedCivilToUtc(year, month, day, hour, minute, input.timeZone);
    solar = apparentSolarClock(utc, input.longitude);
  }

  const lambda = input.timeMode === "solar" ? sunLongitude(new Date(Date.UTC(year, month - 1, day, hour, minute))) : sunLongitude(utc);
  const gYear = utc.getUTCFullYear();
  const liChun = liChunOf(gYear);
  const solarYear = utc.getTime() >= liChun.getTime() ? gYear : gYear - 1;
  const yearSB = yearStemBranch(solarYear);
  const monthBranch = monthBranchFromLongitude(lambda);
  const monthStem = monthStemFromYear(yearSB.stem, monthBranch);

  let dayDate = { year: solar.year, month: solar.month, day: solar.day };
  if (!timeUnknown && solar.dayHours >= 23) {
    dayDate = addCalendarDays(solar.year, solar.month, solar.day, 1);
  }
  const daySB = dayStemBranch(dayDate.year, dayDate.month, dayDate.day);

  let hourPillar: Pillar | null = null;
  if (!timeUnknown) {
    const hb = hourBranchFromSolar(solar.hour, solar.minute);
    const hs = (FIVE_RATS[daySB.stem]! + hb) % 10;
    hourPillar = buildPillar("hour", "Hour", hs, hb, daySB.stem);
  }

  const yearP = buildPillar("year", "Year", yearSB.stem, yearSB.branch, daySB.stem);
  const monthP = buildPillar("month", "Month", monthStem, monthBranch, daySB.stem);
  const dayP = buildPillar("day", "Day", daySB.stem, daySB.branch, daySB.stem);
  const dayMaster = stemOf(daySB.stem);

  const present = [yearP, monthP, dayP, ...(hourPillar ? [hourPillar] : [])];
  const elements = scoreElements(present);
  const elementShare = shares(elements);
  const strength = assessStrength(present, dayMaster, monthBranch);
  const yongShen = pickYongShen({
    dayMaster,
    monthBranch,
    kind: strength.kind,
    elements,
  });
  const interactions = findInteractions(present);
  const roots = stemRoots(present);
  const solarAudit = solarAuditOf(input, utc, solar);
  const luck = buildLuck(input.gender, yearSB.stem, monthStem, monthBranch, daySB.stem, utc, solar.year);
  const transit = buildTransit(daySB.stem, present);

  const jie = JIE_TERMS.find((j) => j.branch === monthBranch)!;

  return {
    input,
    utcIso: utc.toISOString(),
    solar: {
      year: solar.year,
      month: solar.month,
      day: solar.day,
      hour: solar.hour,
      minute: solar.minute,
      sunLongitude: Math.round(lambda * 100) / 100,
    },
    solarYear,
    liChunIso: liChun.toISOString(),
    jie: { name: jie.name, han: jie.han, lon: jie.lon },
    pillars: { year: yearP, month: monthP, day: dayP, hour: hourPillar },
    dayMaster,
    elements,
    elementShare,
    strength,
    yongShen,
    mingGua: mingGuaOf(solarYear, input.gender),
    interactions,
    roots,
    solarAudit,
    luck,
    currentYear: transit.currentYear,
    currentMonth: transit.currentMonth,
    transitNotes: transit.transitNotes,
  };
}

export function pillarList(chart: Chart): Pillar[] {
  const { year, month, day, hour } = chart.pillars;
  return hour ? [year, month, day, hour] : [year, month, day];
}

export function usefulSet(chart: Chart): Set<Element> {
  return new Set([chart.yongShen.element, chart.yongShen.support]);
}
