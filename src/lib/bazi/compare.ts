import { calculateChart, usefulSet, type Chart } from "./chart";
import {
  BRANCH_CLASHES,
  BRANCH_HARMONIES,
  ELEMENT_LABEL,
  KE,
  SHENG,
  TEN_GODS,
  controls,
  generates,
  tenGod,
  type Element,
} from "./constants";
import { COMBO_MATRIX } from "./copy";
import type { Person } from "./types";

export type BondKind = "generates" | "generatedBy" | "controls" | "controlledBy" | "same" | "peer";

export type CompareResult = {
  a: Chart;
  b: Chart;
  score: number;
  headline: string;
  summary: string;
  bond: {
    kind: BondKind;
    aToB: string;
    bToA: string;
    aGodOnB: string;
    bGodOnA: string;
  };
  zodiac: { a: string; b: string; note: string; kind: "harmony" | "clash" | "neutral" };
  dayBranch: { note: string; kind: "harmony" | "clash" | "neutral" };
  yongShen: { aGets: boolean; bGets: boolean; note: string };
  comboKey: string;
  combo: (typeof COMBO_MATRIX)[string];
  friction: string[];
  gifts: string[];
  advice: string[];
  lens: { title: string; body: string };
};

function bondKind(a: Element, b: Element): BondKind {
  if (a === b) return "same";
  if (generates(a, b)) return "generates";
  if (generates(b, a)) return "generatedBy";
  if (controls(a, b)) return "controls";
  if (controls(b, a)) return "controlledBy";
  return "peer";
}

function comboKey(a: Element, b: Element): string {
  if (a === b) return `${a}+${a}`;
  if (generates(a, b) || generates(b, a)) {
    const src = generates(a, b) ? a : b;
    return `${src}+${SHENG[src]}`;
  }
  if (controls(a, b) || controls(b, a)) {
    const src = controls(a, b) ? a : b;
    return `${src}vs${KE[src]}`;
  }
  return `${a}+${b}`;
}

function branchRelation(a: number, b: number): { kind: "harmony" | "clash" | "neutral"; note: string } {
  const h = BRANCH_HARMONIES.find(
    (x) => (x.a === a && x.b === b) || (x.a === b && x.b === a),
  );
  if (h) return { kind: "harmony", note: h.name };
  const c = BRANCH_CLASHES.find(
    (x) => (x.a === a && x.b === b) || (x.a === b && x.b === a),
  );
  if (c) return { kind: "clash", note: c.name };
  return { kind: "neutral", note: "No classic six-harmony or clash between these branches." };
}

const BOND_HEAD: Record<BondKind, (a: string, b: string) => string> = {
  same: (a, b) => `${a} meets ${b} — same metal, two blades`,
  generates: (a, b) => `${a} feeds ${b} — the generating current`,
  generatedBy: (a, b) => `${b} feeds ${a} — you receive`,
  controls: (a, b) => `${a} governs ${b} — the controlling current`,
  controlledBy: (a, b) => `${b} governs ${a} — you are shaped`,
  peer: (a, b) => `${a} and ${b}`,
};

export function compareCharts(
  a: Chart,
  b: Chart,
  nameA: string,
  nameB: string,
  opts?: { relationA?: string; relationB?: string },
): CompareResult {
  const elA = a.dayMaster.element;
  const elB = b.dayMaster.element;
  const kind = bondKind(elA, elB);
  const key = comboKey(elA, elB);
  const combo = COMBO_MATRIX[key] ?? COMBO_MATRIX[`${elA}+${elB}`] ?? COMBO_MATRIX.default;

  const godAB = tenGod(a.dayMaster.index, b.dayMaster.index);
  const godBA = tenGod(b.dayMaster.index, a.dayMaster.index);
  const aGod = TEN_GODS[godAB];
  const bGod = TEN_GODS[godBA];

  const yearRel = branchRelation(a.pillars.year.branch.index, b.pillars.year.branch.index);
  const dayRel = branchRelation(a.pillars.day.branch.index, b.pillars.day.branch.index);

  const aUseful = usefulSet(a);
  const bUseful = usefulSet(b);
  const aGets = aUseful.has(elB);
  const bGets = bUseful.has(elA);

  let score = 52;
  if (kind === "generates" || kind === "generatedBy") score += 16;
  if (kind === "same") score += 6;
  if (kind === "controls" || kind === "controlledBy") score -= 4;
  if (yearRel.kind === "harmony") score += 10;
  if (yearRel.kind === "clash") score -= 12;
  if (dayRel.kind === "harmony") score += 14;
  if (dayRel.kind === "clash") score -= 18;
  if (aGets) score += 8;
  if (bGets) score += 8;
  if (aGets && bGets) score += 4;
  score = Math.max(12, Math.min(94, score));

  const gifts: string[] = [];
  const friction: string[] = [];
  const advice: string[] = [];

  const controlLine: Record<Element, string> = {
    wood: "Wood breaks Earth: opening locked ground, sometimes by force.",
    fire: "Fire melts Metal: refining what is rigid, and able to scorch it.",
    earth: "Earth dams Water: giving form to a tide, and able to stall it.",
    metal: "Metal cuts Wood: giving the tree a shape, and able to wound it.",
    water: "Water cools Fire: tempering a blaze, and able to put the hearth out.",
  };

  if (kind === "generates") {
    gifts.push(`${nameA} is fuel and context for ${nameB}. Teaching, producing, opening doors.`);
    friction.push(`${nameA} can empty out. If ${nameB} only consumes, the generating cycle becomes exhaustion.`);
    advice.push(`${nameB} must return warmth — recognition, rest, actual care — or the current dries.`);
  } else if (kind === "generatedBy") {
    gifts.push(`${nameB} feeds ${nameA}. Shelter, ideas, cover.`);
    friction.push(`${nameA} may take the nourishment for granted and drift.`);
    advice.push(`${nameA} should name what is received. Gratitude keeps the generating cycle from turning parasitic.`);
  } else if (kind === "controls") {
    gifts.push(`${nameA} shapes ${nameB}. ${controlLine[elA]}`);
    friction.push(`${nameB} can feel cut or cooled. Unchecked, the controlling cycle becomes Cheng — excess conquest.`);
    advice.push("Keep a third element as arbiter so the cut stays a craft, not a wound.");
  } else if (kind === "controlledBy") {
    gifts.push(`${nameB} disciplines ${nameA}'s surplus. Useful when ${nameA} is strong. ${controlLine[elB]}`);
    friction.push(`If ${nameA} is already weak, this pairing feels like weather they cannot leave.`);
    advice.push(`${nameA} needs Resource and peers outside the pair. Do not let the bond be the only climate.`);
  } else {
    gifts.push("Same element: recognition at a glance. Shared pace, shared taste, shared blind spots.");
    friction.push("Two of the same can compete for the same air. Rob Wealth dynamics if polarities oppose.");
    advice.push("Split domains. One leads in one field, the other in another. Do not occupy the same throne.");
  }

  if (yearRel.kind === "harmony") gifts.push(`Year branches: ${yearRel.note}. Social selves cooperate.`);
  if (yearRel.kind === "clash") friction.push(`Year branches: ${yearRel.note}. Public life and family style collide.`);
  if (dayRel.kind === "harmony") gifts.push(`Day branches (spouse palaces): ${dayRel.note}. The marriage house itself wants to bind.`);
  if (dayRel.kind === "clash") friction.push(`Day branches: ${dayRel.note}. Intimacy is weather — moves, ruptures, repairs.`);

  if (aGets && bGets) gifts.push("Each person carries the other's useful god. Mutual medicine.");
  else if (aGets) gifts.push(`${nameB}'s Day Master is useful to ${nameA}'s chart.`);
  else if (bGets) gifts.push(`${nameA}'s Day Master is useful to ${nameB}'s chart.`);
  else friction.push("Neither Day Master is the other's useful god. The attraction is real; the nutrition is not automatic.");

  advice.push(combo.advice);
  advice.push("This is a map of currents, not a verdict. Behavior still writes the year.");

  const lens = lensCopy(opts?.relationB ?? "other", nameA, nameB, kind, dayRel.kind);

  const aToB = `To ${nameB}, ${nameA} arrives as ${aGod.name} (${aGod.han}) — ${aGod.group.toLowerCase()}.`;
  const bToA = `To ${nameA}, ${nameB} arrives as ${bGod.name} (${bGod.han}) — ${bGod.group.toLowerCase()}.`;

  let summary = combo.psychology;
  if (dayRel.kind === "clash") summary += " The day-branch clash makes the private life the proving ground.";
  if (aGets && bGets) summary += " Fortunately, each one is medicine the other can actually use.";

  return {
    a,
    b,
    score,
    headline: BOND_HEAD[kind](ELEMENT_LABEL[elA], ELEMENT_LABEL[elB]),
    summary,
    bond: {
      kind,
      aToB,
      bToA,
      aGodOnB: aGod.name,
      bGodOnA: bGod.name,
    },
    zodiac: {
      a: a.pillars.year.branch.animal,
      b: b.pillars.year.branch.animal,
      note: yearRel.note,
      kind: yearRel.kind,
    },
    dayBranch: dayRel,
    yongShen: {
      aGets,
      bGets,
      note: aGets && bGets
        ? "Mutual useful-god match."
        : aGets
          ? `${nameB} supplies ${nameA}'s useful element.`
          : bGets
            ? `${nameA} supplies ${nameB}'s useful element.`
            : "No useful-god match at the Day Master.",
    },
    comboKey: key,
    combo,
    friction,
    gifts,
    advice,
    lens,
  };
}

function lensCopy(
  relationB: string,
  nameA: string,
  nameB: string,
  kind: BondKind,
  dayKind: "harmony" | "clash" | "neutral",
): { title: string; body: string } {
  if (relationB === "boss") {
    return {
      title: "You and a boss",
      body:
        kind === "controlledBy" || kind === "controls"
          ? `${nameB} sits in the authority current. If you are already weak, this office will feel like weather you cannot leave. If you are strong, the same current is the blade that gives you rank.`
          : `${nameB} as superior: watch whether they feed you (resource) or spend you (output). A generating boss is a teacher. A peer boss is a rival with a title.`,
    };
  }
  if (relationB === "colleague") {
    return {
      title: "You and a colleague",
      body:
        kind === "same"
          ? `Two of the same element in one office. Split domains or you will compete for the same air.`
          : `Beside ${nameB} the question is pace: who generates, who drains, who cuts. Useful-god match means they are actually good for your work climate — not only easy to talk to.`,
    };
  }
  if (relationB === "crush") {
    return {
      title: "You and a crush",
      body:
        dayKind === "clash"
          ? `Attraction is real; the day branches already argue. Heat with a weather warning. Do not confuse intensity with a house.`
          : `Read wealth and officer gods here. If ${nameB} is your wealth, desire is structured. If they are your useful god, the pull is medicine. If neither, the spark still needs a third element — a shared practice, not only nights.`,
    };
  }
  if (relationB === "partner") {
    return {
      title: "You and a partner",
      body:
        dayKind === "harmony"
          ? `The marriage palaces want to bind. That is a gift, not a guarantee — it still has to be lived.`
          : `The day branch is the house. Clashes here show up as moves, repairs, and nights that will not settle. The useful god of each chart is the climate the other should learn to keep.`,
    };
  }
  if (relationB === "child") {
    return {
      title: "You and a child",
      body: `${nameA}'s hour pillar is the child palace; ${nameB}'s chart is a person. Generating currents look like teaching. Controlling currents look like too much blade on a sapling. Favour their useful god, not your surplus.`,
    };
  }
  if (relationB === "parent") {
    return {
      title: "You and a parent",
      body: `Year and month hold the first climate. If ${nameB} is resource, they still feed you. If they are officer, the childhood was a government. Adult life is allowed to choose a different season.`,
    };
  }
  if (relationB === "sibling") {
    return {
      title: "You and a sibling",
      body: `Peers from the same year-weather. Alliance or a race for the canopy. Split the forest: different work, different cities, same blood.`,
    };
  }
  return {
    title: "Two charts",
    body: `Read the generating and controlling current first, then whether each one carries the other's useful god.`,
  };
}

export function comparePeople(a: Person, b: Person): CompareResult {
  return compareCharts(calculateChart(a.birth), calculateChart(b.birth), a.name, b.name, {
    relationA: a.relation,
    relationB: b.relation,
  });
}

/** The phase a shared poem should sit with — the useful climate when one chart feeds the other. */
export function bondElement(result: CompareResult): Element {
  if (result.yongShen.aGets && !result.yongShen.bGets) return result.b.dayMaster.element;
  if (result.yongShen.bGets && !result.yongShen.aGets) return result.a.dayMaster.element;
  if (result.bond.kind === "generates") return result.b.dayMaster.element;
  if (result.bond.kind === "generatedBy") return result.a.dayMaster.element;
  if (result.yongShen.aGets && result.yongShen.bGets) return result.a.yongShen.element;
  return result.a.dayMaster.element;
}
