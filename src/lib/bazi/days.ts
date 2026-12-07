import { julianDayNumber } from "./astronomy";
import type { Chart } from "./chart";
import {
  BRANCH_CLASHES,
  BRANCH_HARMONIES,
  BRANCH_HARMS,
  ELEMENT_LABEL,
  TEN_GODS,
  branchOf,
  stemOf,
  tenGod,
  type Element,
  type TenGodKey,
} from "./constants";

export type Tone = "favourable" | "neutral" | "challenging";

export type ActivityKey = "travel" | "signing" | "moving" | "starting" | "meetings" | "romance";

export const ACTIVITY_LABEL: Record<ActivityKey, string> = {
  travel: "Travel",
  signing: "Signing",
  moving: "Moving",
  starting: "Starting",
  meetings: "Meetings",
  romance: "Romance",
};

export const TONE_LABEL: Record<Tone, string> = {
  favourable: "Favourable",
  neutral: "Neutral",
  challenging: "Challenging",
};

export type DayActivity = { key: ActivityKey; tone: Tone; note: string };

export type DayRead = {
  year: number;
  month: number;
  day: number;
  iso: string;
  weekday: string;
  stemHan: string;
  branchHan: string;
  stemName: string;
  animal: string;
  element: Element;
  godName: string;
  godHan: string;
  godGroup: string;
  tone: Tone;
  score: number;
  why: string;
  advice: string;
  activities: DayActivity[];
  poemElement: Element;
};

const ADVICE: Record<TenGodKey, Record<Tone, string>> = {
  zhengGuan: {
    favourable: "Good for negotiations and for signing what you can keep.",
    neutral: "Meetings can hold, if you do not add a second promise.",
    challenging: "Delay the contract. Rank is loud today and easy to misread.",
  },
  qiSha: {
    favourable: "Pressure can be used. Decide one hard thing, then stop.",
    neutral: "Keep meetings short. Do not pick a fight you cannot leave.",
    challenging: "Rest from conflict. Seven Killings is weather, not a plan.",
  },
  zhengCai: {
    favourable: "Good for earned money and a clear price. Pay what you owe.",
    neutral: "Ordinary for accounts. Do not dress a want as a need.",
    challenging: "Avoid big spending. The purse and the mood disagree.",
  },
  pianCai: {
    favourable: "A side chance may be real. Take the small one, not the boast.",
    neutral: "Windfall weather. Look, do not reorganise your life around it.",
    challenging: "Avoid big spending. A lucky feeling is not a budget.",
  },
  shiShen: {
    favourable: "Good for starting a project and for talk that should land softly.",
    neutral: "Make something small. Do not perform the whole idea.",
    challenging: "Create in private. The output wants an audience it should not have.",
  },
  shangGuan: {
    favourable: "The voice is sharp in a useful way. Say the necessary sentence.",
    neutral: "Speak once. Wit turns into a wound if you enjoy it.",
    challenging: "Speak less in rooms with rank. The voice cuts today.",
  },
  zhengYin: {
    favourable: "Good for study, recovery, and receiving help.",
    neutral: "A day for rest and reading, not for forcing a start.",
    challenging: "Rest. Do not sign away a quiet day to look busy.",
  },
  pianYin: {
    favourable: "Good for research and for a plan you do not announce.",
    neutral: "Think it through. Unorthodox ideas need a second morning.",
    challenging: "Do not decide from a mood of suspicion. Sleep on it.",
  },
  biJian: {
    favourable: "Good for meetings with peers. Split the work.",
    neutral: "Company helps, if nobody has to win the room.",
    challenging: "Avoid big spending with friends. Peers can empty the purse.",
  },
  jieCai: {
    favourable: "A rival can sharpen you. Keep your own account.",
    neutral: "Collaborate, then separate the money.",
    challenging: "Avoid big spending and shared bets. Rob Wealth is in the day.",
  },
};

const ACT_NOTE: Record<ActivityKey, Record<Tone, string>> = {
  travel: {
    favourable: "A good day to set out.",
    neutral: "Travel is ordinary. Leave slack in the plan.",
    challenging: "Leave the long journey for another day.",
  },
  signing: {
    favourable: "Good for signing what you can keep.",
    neutral: "Read it twice before you sign.",
    challenging: "Do not sign. The promise will not sit still.",
  },
  moving: {
    favourable: "A fair day to change rooms or houses.",
    neutral: "Moving is possible. Do not also start a quarrel.",
    challenging: "Do not move house today.",
  },
  starting: {
    favourable: "Good for starting a project.",
    neutral: "Begin small. Do not bet the month on it.",
    challenging: "Do not open a new work today.",
  },
  meetings: {
    favourable: "Good for meetings and negotiations.",
    neutral: "Meet, then stop. One subject is enough.",
    challenging: "Keep the meeting short, or move it.",
  },
  romance: {
    favourable: "Romance has an easier door.",
    neutral: "Company is fine. Do not force a confession.",
    challenging: "Leave the big romantic ask.",
  },
};

function branchKind(a: number, b: number): "harmony" | "clash" | "harm" | "neutral" {
  if (BRANCH_HARMONIES.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))) return "harmony";
  if (BRANCH_CLASHES.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))) return "clash";
  if (BRANCH_HARMS.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))) return "harm";
  return "neutral";
}

function branchName(a: number, b: number, kind: "harmony" | "clash" | "harm"): string {
  const list = kind === "harmony" ? BRANCH_HARMONIES : kind === "clash" ? BRANCH_CLASHES : BRANCH_HARMS;
  return list.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))?.name ?? kind;
}

function clampScore(n: number): number {
  return Math.max(8, Math.min(96, Math.round(n)));
}

function toneOf(score: number): Tone {
  if (score >= 62) return "favourable";
  if (score <= 42) return "challenging";
  return "neutral";
}

function weekdayOf(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function readDay(chart: Chart, year: number, month: number, day: number): DayRead {
  const jdn = julianDayNumber(year, month, day);
  const idx = (((jdn + 49) % 60) + 60) % 60;
  const stem = stemOf(idx % 10);
  const branch = branchOf(idx % 12);
  const godKey = tenGod(chart.dayMaster.index, stem.index);
  const god = TEN_GODS[godKey];
  const element = stem.element;
  const useful = chart.yongShen.element;
  const support = chart.yongShen.support;
  const avoid = chart.yongShen.avoid;
  const dayBranch = chart.pillars.day.branch.index;
  const yearBranch = chart.pillars.year.branch.index;
  const dayRel = branchKind(dayBranch, branch.index);
  const yearRel = branchKind(yearBranch, branch.index);

  let score = 50;
  if (element === useful) score += 18;
  else if (element === support) score += 10;
  else if (element === avoid) score -= 16;
  if (dayRel === "harmony") score += 12;
  if (dayRel === "clash") score -= 14;
  if (dayRel === "harm") score -= 6;
  if (yearRel === "harmony") score += 4;
  if (yearRel === "clash") score -= 6;
  if (god.group === "Resource") score += 4;
  if (godKey === "shiShen") score += 4;
  if (godKey === "zhengGuan" || godKey === "zhengCai") score += 3;
  if (godKey === "qiSha") score -= 6;
  if (godKey === "shangGuan") score -= 4;
  if (godKey === "jieCai") score -= 4;
  score = clampScore(score);
  const tone = toneOf(score);

  const elementLine =
    element === useful
      ? `${ELEMENT_LABEL[element]} is your useful god — weather this chart can use.`
      : element === support
        ? `${ELEMENT_LABEL[element]} supports the useful god (${ELEMENT_LABEL[useful]}).`
        : element === avoid
          ? `${ELEMENT_LABEL[element]} is the element this chart is asked not to feed.`
          : `${ELEMENT_LABEL[element]} is neither the useful god nor the element to avoid.`;

  const branchLine =
    dayRel === "neutral"
      ? yearRel === "neutral"
        ? "No classic harmony or clash with your day or year branch."
        : `Year branch: ${branchName(yearBranch, branch.index, yearRel)}.`
      : `Day branch: ${branchName(dayBranch, branch.index, dayRel)}.`;

  const rider =
    dayRel === "clash"
      ? " The day branch clashes yours, so travel and a house move want another date."
      : dayRel === "harmony"
        ? " The day branches combine, which softens meetings and company."
        : yearRel === "clash"
          ? " The year branch clashes, so keep public plans modest."
          : "";

  const activities = activityList({
    godKey,
    group: god.group,
    dayRel,
    useful: element === useful,
    support: element === support,
    avoid: element === avoid,
  });

  const poemElement: Element = tone === "challenging" ? useful : element;

  return {
    year,
    month,
    day,
    iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    weekday: weekdayOf(year, month, day),
    stemHan: stem.han,
    branchHan: branch.han,
    stemName: stem.name,
    animal: branch.animal,
    element,
    godName: god.name,
    godHan: god.han,
    godGroup: god.group,
    tone,
    score,
    why: `Today's ${stem.name} (${stem.han}) arrives as ${god.name} (${god.han}) on your ${chart.dayMaster.name} Day Master. ${elementLine} ${branchLine}`,
    advice: `${ADVICE[godKey][tone]}${rider}`,
    activities,
    poemElement,
  };
}

function activityList(input: {
  godKey: TenGodKey;
  group: string;
  dayRel: "harmony" | "clash" | "harm" | "neutral";
  useful: boolean;
  support: boolean;
  avoid: boolean;
}): DayActivity[] {
  const { godKey, group, dayRel, useful, support, avoid } = input;
  const score = (base: number, mods: number) => toneOf(clampScore(base + mods));
  const clash = dayRel === "clash" ? -18 : dayRel === "harm" ? -8 : dayRel === "harmony" ? 12 : 0;

  const rows: { key: ActivityKey; tone: Tone }[] = [
    {
      key: "travel",
      tone: score(
        50,
        clash +
          (group === "Output" || group === "Wealth" ? 8 : 0) +
          (godKey === "qiSha" ? -10 : 0) +
          (useful ? 6 : 0),
      ),
    },
    {
      key: "signing",
      tone: score(
        48,
        (godKey === "zhengGuan" || godKey === "zhengCai" ? 16 : 0) +
          (godKey === "shangGuan" || godKey === "jieCai" ? -14 : 0) +
          (dayRel === "clash" ? -12 : 0) +
          (useful ? 6 : 0),
      ),
    },
    {
      key: "moving",
      tone: score(48, clash + (useful ? 8 : 0) + (avoid ? -10 : 0)),
    },
    {
      key: "starting",
      tone: score(
        48,
        (godKey === "shiShen" || godKey === "biJian" ? 12 : 0) +
          (useful || support ? 10 : 0) +
          (godKey === "qiSha" || avoid ? -12 : 0) +
          (dayRel === "clash" ? -8 : 0),
      ),
    },
    {
      key: "meetings",
      tone: score(
        50,
        (godKey === "zhengGuan" || godKey === "biJian" || godKey === "zhengYin" ? 12 : 0) +
          (godKey === "shangGuan" ? -12 : 0) +
          (dayRel === "clash" ? -10 : dayRel === "harmony" ? 6 : 0) +
          (useful ? 4 : 0),
      ),
    },
    {
      key: "romance",
      tone: score(
        48,
        (group === "Wealth" ? 12 : 0) +
          (dayRel === "harmony" ? 14 : dayRel === "clash" ? -16 : 0) +
          (godKey === "jieCai" ? -8 : 0) +
          (useful ? 4 : 0),
      ),
    },
  ];

  return rows.map((row) => ({ ...row, note: ACT_NOTE[row.key][row.tone] }));
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Monday = 0. */
export function mondayLead(year: number, month: number): number {
  const sun0 = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return (sun0 + 6) % 7;
}

export function monthReads(chart: Chart, year: number, month: number): DayRead[] {
  const n = daysInMonth(year, month);
  const days: DayRead[] = [];
  for (let day = 1; day <= n; day++) days.push(readDay(chart, year, month, day));
  return days;
}

export function monthTitle(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
