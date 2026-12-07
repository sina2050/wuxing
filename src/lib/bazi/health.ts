import type { Chart } from "./chart";
import { pillarList } from "./chart";
import { CITIES } from "./cities";
import {
  ELEMENTS,
  KE,
  STEM_COMBINATIONS,
  TRIPLE_HARMONIES,
  type Element,
} from "./constants";

/** Medical BaZi as body climate. Correspondence, not a diagnosis. No pulse tool, no surgery odds. */

export type ClimateKind = "hot" | "cold" | "damp" | "dry" | "mixed";

export type HealthAlert = {
  key: string;
  severity: "watch" | "loud";
  title: string;
  body: string;
};

export type OrganCard = {
  element: Element;
  primary: string;
  tissue: string;
  share: number;
  role: "overload" | "support" | "neutral";
  note: string;
};

export type HealthReading = {
  climate: ClimateKind;
  climateTitle: string;
  climateWhy: string;
  yangShare: number;
  yinShare: number;
  earthShare: number;
  earthBuffer: { kind: "wet" | "dry" | "mixed"; note: string } | null;
  vitality: Chart["strength"]["kind"];
  vitalityWhy: string;
  dominant: Element;
  weakest: Element;
  yongShen: Element;
  organs: OrganCard[];
  dayBranch: {
    animal: string;
    han: string;
    zone: "cooling" | "heating" | "wet" | "dry" | "neutral";
    note: string;
  };
  dayMasterBody: { title: string; body: string } | null;
  rootCause: { title: string; body: string } | null;
  alerts: HealthAlert[];
  bingXin: boolean;
  geography: string | null;
};

export const ORGAN: Record<
  Element,
  { primary: string; tissue: string; overload: string; deplete: string }
> = {
  wood: {
    primary: "Liver and gallbladder",
    tissue: "Nerves, eyes, tendons, the sides of the body.",
    overload: "Tension in the sides, a jaw that will not unclench, rising acid, anger with nowhere to go.",
    deplete: "Vision tires, tendons stiffen, the plan will not start.",
  },
  fire: {
    primary: "Heart and small intestine",
    tissue: "Circulation, heat, tongue, the face, sleep.",
    overload: "A pulse that runs, no night, the face too bright, heat that will not step down.",
    deplete: "A cold stage: anxiety, a heart that will not come forward, poor circulation.",
  },
  earth: {
    primary: "Stomach, spleen, pancreas",
    tissue: "Digestion, flesh, lymph, the mouth.",
    overload: "Damp, bloating, the body as warehouse, worry after meals.",
    deplete: "Nothing lands. Reflux, a stomach under siege, nutrients that will not stay.",
  },
  metal: {
    primary: "Lungs and large intestine",
    tissue: "Skin, pores, the cooling of the heart, immunity.",
    overload: "Dryness, a chest that will not open, grief stored as structure.",
    deplete: "Breath that will not finish, thin skin, a bowel that will not complete, the cooler fails.",
  },
  water: {
    primary: "Kidneys and bladder",
    tissue: "Jing, ears, bones, the reproductive house.",
    overload: "Cold, swell, fear, fluids that will not move, a tide that will not recede.",
    deplete: "Fatigue at the root, dry essence, the pelvis without a well.",
  },
};

const WORD: Record<Element, string> = {
  wood: "Wood",
  fire: "Fire",
  earth: "Earth",
  metal: "Metal",
  water: "Water",
};

const COOLING = new Set([8, 9]); // Shen, You — metal AC
const HEATING = new Set([5, 6]); // Si, Wu
const WET_EARTH = new Set([1, 4]); // Chou, Chen
const DRY_EARTH = new Set([7, 10]); // Wei, Xu

const STEM_COMBO_MED: Record<
  string,
  { title: string; body: string }
> = {
  "Jia–Ji combine to Earth": {
    title: "Jia and Ji combine toward Earth",
    body: "The sprout takes soil. Wood and Earth bind so the first shoot can root — digestion, flesh, a place to land. In a dry chart this is food. In a damp chart it can warehouse.",
  },
  "Yi–Geng combine to Metal": {
    title: "Yi and Geng combine toward Metal",
    body: "The vine takes a trellis. Flexible growth meets ore and becomes structure — tendons with a boundary, a plan with an edge. Useful as discipline; excess as a blade on Wood.",
  },
  "Bing–Xin combine to Water": {
    title: "Bing and Xin combine toward Water",
    body: "The sun meets the jewel and the classical transform is Water — flower into seed. Circulation (Bing) offering itself to Jing. In a hot chart this is a hidden well. In a cold chart it can over-condense.",
  },
  "Ding–Ren combine to Wood": {
    title: "Ding and Ren combine toward Wood",
    body: "The lamp meets the ocean and the transform is Wood — a night light that still wants to grow. Continuity as a plan, not as heat.",
  },
  "Wu–Gui combine to Fire": {
    title: "Wu and Gui combine toward Fire",
    body: "Mountain and dew combine toward Fire — the center producing heat. Useful in a cold house; a second kiln if the chart is already hot.",
  },
};

function ranked(share: Record<Element, number>): Element[] {
  return ELEMENTS.slice().sort((a, b) => share[b] - share[a]);
}

function natalBranches(chart: Chart): number[] {
  return pillarList(chart).map((p) => p.branch.index);
}

function extraBranches(chart: Chart): { i: number; label: string }[] {
  const out: { i: number; label: string }[] = [
    { i: chart.currentYear.branch.index, label: `the year ${chart.currentYear.year}` },
  ];
  if (chart.luck) {
    const y = new Date().getFullYear();
    const c = chart.luck.cycles.find((x) => y >= x.yearFrom && y < x.yearTo);
    if (c) out.push({ i: c.branch.index, label: `this luck pillar (${c.branch.animal})` });
  }
  return out;
}

function tripleHits(present: Set<number>, t: (typeof TRIPLE_HARMONIES)[number]) {
  return t.branches.filter((b) => present.has(b)).length;
}

function earthVaults(chart: Chart) {
  const natal = natalBranches(chart);
  return {
    wet: natal.filter((b) => WET_EARTH.has(b)).length,
    dry: natal.filter((b) => DRY_EARTH.has(b)).length,
  };
}

function climateOf(chart: Chart): Pick<HealthReading, "climate" | "climateTitle" | "climateWhy"> {
  const s = chart.elementShare;
  const yang = s.wood + s.fire;
  const yin = s.metal + s.water;
  const natal = new Set(natalBranches(chart));
  const fireT = TRIPLE_HARMONIES.find((t) => t.result === "fire")!;
  const waterT = TRIPLE_HARMONIES.find((t) => t.result === "water")!;
  const fireN = tripleHits(natal, fireT);
  const waterN = tripleHits(natal, waterT);
  const { wet, dry } = earthVaults(chart);
  const female = chart.input.gender === "female";

  if (fireN === 3) {
    return {
      climate: "hot",
      climateTitle: "Hot chart",
      climateWhy: female
        ? "A full Fire frame is in the branches. Heat expands and dries Yin fluids, and loads the heart. Classical weather: a pulse that runs, a night that will not come, dryness of skin and mucosa. Yin fluids are the scarce resource. Viscera weather, not a mood, and not a forecast."
        : "A full Fire frame is in the branches. Heat expands and dries Yin fluids, and loads the heart. Classical weather: a pulse that runs, a night that will not come, dryness of skin and mucosa, a bowel and stomach that run hot. Viscera weather, not a mood.",
    };
  }
  if (waterN === 3) {
    return {
      climate: "cold",
      climateTitle: "Cold chart",
      climateWhy:
        "A full Water frame floods the branches. Metabolism slows, fluids stagnate, Fire in the heart and stomach is pushed under. Classical weather: a cold that settles, swell, a mood that will not lift. Warmth and movement, not another well.",
    };
  }
  if (yang - yin >= 0.16) {
    return {
      climate: "hot",
      climateTitle: "Hot chart",
      climateWhy: female
        ? "Wood and Fire outweigh Metal and Water. Expansion without enough cooling. Fluids thin; the pulse wants to run. Classical signs: a face that runs hot, a night that will not come, dryness of skin and mucosa. Yin is the resource to keep."
        : "Wood and Fire outweigh Metal and Water. Expansion without enough cooling. Fluids thin; the pulse wants to run. Classical signs: a face that runs hot, a night that will not come, dryness of skin and mucosa, a heart asked to carry heat.",
    };
  }
  if (yin - yang >= 0.16) {
    return {
      climate: "cold",
      climateTitle: "Cold chart",
      climateWhy:
        "Metal and Water outweigh Wood and Fire. Compression, cold, a furnace that will not catch. Fluids want to pool and slow. The work is warmth and movement, not another well.",
    };
  }
  if (s.earth >= 0.3 && wet > dry) {
    return {
      climate: "damp",
      climateTitle: "Damp earth",
      climateWhy:
        "Earth is loud and the wet vaults (Ox, Dragon) are in. Digestion holds what it should send on. Lymph slows. Earth is the mediator — here it is a cistern, not a kiln.",
    };
  }
  if (s.earth >= 0.28 && dry > wet) {
    return {
      climate: "dry",
      climateTitle: "Dry earth",
      climateWhy:
        "Earth is loud and the dry vaults (Goat, Dog) are in. Heat without a well. Skin and stool dry before the pulse does. Earth is the mediator — here it is a kiln.",
    };
  }
  return {
    climate: "mixed",
    climateTitle: "Mixed climate",
    climateWhy:
      "No one polarity owns the house. Watch the useful god and the organ that is already thin — that is where weather arrives first.",
  };
}

function earthBufferOf(chart: Chart): HealthReading["earthBuffer"] {
  const { wet, dry } = earthVaults(chart);
  if (wet === 0 && dry === 0) return null;
  if (wet > dry) {
    return {
      kind: "wet",
      note: "Earth as buffer is wet: Ox and Dragon are cold-damp cisterns. Useful in heat; in a cold chart they pool.",
    };
  }
  if (dry > wet) {
    return {
      kind: "dry",
      note: "Earth as buffer is dry: Goat and Dog are warm kilns. They hold a hot chart hotter; they can thaw a cold one.",
    };
  }
  return {
    kind: "mixed",
    note: "Earth as buffer is split — wet vault and dry vault both in. The middle both holds and bakes. Food and damp decide which wins.",
  };
}

function vitalityWhy(kind: Chart["strength"]["kind"]): string {
  if (kind === "strong") {
    return "High reserve. You can push through work, family, money. The medical cost is that early signals are ignored until a cliff — a crisis that looks sudden and was not.";
  }
  if (kind === "weak") {
    return "Lower reserve, faster fatigue. The gift is awareness: you lie down, you read, you ask. Mild chronic weather is likelier than a collapse you never saw.";
  }
  if (kind === "follow") {
    return "The Day Master is unrooted. The body follows the dominant current. Do not rescue the self against the climate — support the current that already runs.";
  }
  return "Reserve sits near the midline. Neither a cliff nor a constant watch. Keep the useful god in food, sleep, and the room.";
}

function dayBranchOf(chart: Chart): HealthReading["dayBranch"] {
  const b = chart.pillars.day.branch;
  const c = climateOf(chart).climate;
  const hot = c === "hot" || c === "dry";
  const spouse =
    " The day branch is also the spouse palace: intimate weather and the reproductive house share a gate.";
  if (COOLING.has(b.index)) {
    return {
      animal: b.animal,
      han: b.han,
      zone: "cooling",
      note: hot
        ? `The day branch is ${b.animal} — Metal in the lower house. An internal cooler: heat from the chest can drop before it scorches what is below.${spouse}`
        : `The day branch is ${b.animal} — Metal below. Structure and cooling in the lower body. In a cold chart this can over-condense; keep a little Fire in food and light.${spouse}`,
    };
  }
  if (HEATING.has(b.index)) {
    return {
      animal: b.animal,
      han: b.han,
      zone: "heating",
      note: `The day branch is ${b.animal} — Fire in the lower house. No built-in cooler. In a hot chart that house runs dry. Water and Metal here are climate, not a treatment.${spouse}`,
    };
  }
  if (WET_EARTH.has(b.index)) {
    return {
      animal: b.animal,
      han: b.han,
      zone: "wet",
      note: `The day branch is ${b.animal} — wet Earth in the lower house. A cistern. Useful in heat; in a cold chart it holds weather instead of passing it on.${spouse}`,
    };
  }
  if (DRY_EARTH.has(b.index)) {
    return {
      animal: b.animal,
      han: b.han,
      zone: "dry",
      note: `The day branch is ${b.animal} — dry Earth below. A kiln more than a well. Pair it with Water if the chart is already hot.${spouse}`,
    };
  }
  return {
    animal: b.animal,
    han: b.han,
    zone: "neutral",
    note: `The day branch is ${b.animal}. Stems are the chest and the face; this branch is the pelvis, hips, knees, the spouse palace — the lower house of Jing.`,
  };
}

function dayMasterBodyOf(chart: Chart, climate: ClimateKind, fireFrame: boolean): HealthReading["dayMasterBody"] {
  if (chart.dayMaster.key !== "bing") return null;
  const loud = climate === "hot" || climate === "dry" || fireFrame || chart.elementShare.fire >= 0.28;
  if (loud) {
    return {
      title: "Bing Fire — the sun in excess",
      body: "Yang within Yang. Light, heat, the heart, the face, the shoulders. The sun does not choose who it illuminates — and stands alone in the sky. Excess dries Yin, runs the pulse, steals the night, burns the generous person from the inside. The classical cooler is Water and Metal, not more south.",
    };
  }
  return {
    title: "Bing Fire — the sun",
    body: "Yang within Yang. Circulation, warmth, sight, a heat that is given without picking favourites. When Bing meets Xin the flower becomes seed — personal brightness offered to Jing. Keep the well; do not let the sun drink it dry.",
  };
}

function rootCauseOf(dominant: Element, weakest: Element): HealthReading["rootCause"] {
  if (KE[dominant] !== weakest) return null;
  const map: Record<string, { title: string; body: string }> = {
    "wood>earth": {
      title: "Wood over Earth",
      body: "Wood invading Earth: the stomach climate has its root in Wood. Acid and a field that will not settle are the weather, not a procedure. Fire is the bridge — it spends the tree and feeds the field. This is not a recommendation for or against any treatment.",
    },
    "fire>metal": {
      title: "Fire over Metal",
      body: "Heat over Metal: the lung and skin climate dries. A chest that will not moisten, skin that cracks, a bowel that cannot finish. Do not pile more Fire on Metal. Earth spends the heat and bears Metal. Climate, not a protocol.",
    },
    "earth>water": {
      title: "Earth over Water",
      body: "Earth over Water: a dam across the kidney climate. Swell, Jing that will not flow. Metal is the bridge: it spends Earth and condenses Water. Not a finding and not a plan of care.",
    },
    "metal>wood": {
      title: "Metal over Wood",
      body: "The blade on the tendon. Tightness, eyes under pressure, a plan cut before it grows. Water spends Metal and feeds Wood.",
    },
    "water>fire": {
      title: "Water over Fire",
      body: "The well puts the hearth out. Cold hands, a slow pulse, a mood that will not lift. Wood spends Water and feeds Fire.",
    },
  };
  return map[`${dominant}>${weakest}`] ?? null;
}

function geographyOf(chart: Chart): string | null {
  const hit = CITIES.find((c) => chart.input.placeName.startsWith(c.name));
  if (!hit) return null;
  const lat = Math.abs(hit.lat);
  const bits: string[] = [];
  if (lat <= 23) {
    bits.push(
      `${hit.name} sits in the fire belt. A hot chart stacked on equatorial heat dries Yin faster — Water and Metal in food, night, and rooms are not optional.`,
    );
  } else if (lat >= 55) {
    bits.push(
      `${hit.name} sits in the water belt. A cold chart stacked on northern dark pools more easily — Bing Fire as daylight, movement, and warm meals.`,
    );
  }
  if (hit.lon >= 100) {
    bits.push("East of the great land: Wood weather (growth, liver, the plan) is louder here than at home.");
  } else if (hit.lon <= -80) {
    bits.push("West of the ocean: Metal weather (structure, lungs, skin dryness) is louder here than at home.");
  }
  return bits.length ? bits.join(" ") : null;
}

function stemComboAlerts(chart: Chart): HealthAlert[] {
  const stems = new Set(pillarList(chart).map((p) => p.stem.index));
  const out: HealthAlert[] = [];
  for (const c of STEM_COMBINATIONS) {
    if (!stems.has(c.a) || !stems.has(c.b)) continue;
    const med = STEM_COMBO_MED[c.name];
    if (!med) continue;
    out.push({
      key: `combo-${c.a}-${c.b}`,
      severity: "watch",
      title: med.title,
      body: med.body,
    });
  }
  return out;
}

export function readHealth(chart: Chart): HealthReading {
  const share = chart.elementShare;
  const order = ranked(share);
  const dominant = order[0]!;
  const weakest = order[4]!;
  const yongShen = chart.yongShen.element;
  const climate = climateOf(chart);
  const natal = natalBranches(chart);
  const natalSet = new Set(natal);
  const extras = extraBranches(chart);
  const alerts: HealthAlert[] = [];
  const female = chart.input.gender === "female";
  let fireFrameNatal = false;

  for (const t of TRIPLE_HARMONIES) {
    if (t.result !== "fire" && t.result !== "water") continue;
    const n = tripleHits(natalSet, t);
    if (n === 3) {
      if (t.result === "fire") fireFrameNatal = true;
      alerts.push({
        key: `triple-${t.result}`,
        severity: "loud",
        title: t.result === "fire" ? "Fire frame in the viscera" : "Water frame in the viscera",
        body:
          t.result === "fire"
            ? female
              ? "Tiger, Horse and Dog are all in the natal branches. The frame dries Water and Metal together: Yin fluids, the bowel, the stomach climate. Hydrate and cool as climate — correspondence, not a diagnosis, and not a percentage of anything."
              : "Tiger, Horse and Dog are all in the natal branches. The frame dries Water and Metal together: bowel climate, stomach climate, Yin fluids. Hydrate and cool. Correspondence, not a diagnosis, and not a percentage of anything."
            : "Monkey, Rat and Dragon are all in the natal branches. Cold and water suppress the heart and the stomach: swell, a mood that will not lift, a furnace that will not catch. Move, warm, do not add more wells.",
      });
    } else if (n === 2) {
      const live = new Set([...natal, ...extras.map((e) => e.i)]);
      if (tripleHits(live, t) === 3) {
        const who = extras.find((e) => t.branches.includes(e.i));
        alerts.push({
          key: `triple-live-${t.result}`,
          severity: "watch",
          title: `${WORD[t.result]} frame completing`,
          body:
            t.result === "fire"
              ? `${t.name} is two natal branches plus ${who?.label ?? "this period"}. A luck or year pillar can switch the drying weather on. Watch sleep, fluids, and heat. Climate, not a prognosis.`
              : `${t.name} is two natal branches plus ${who?.label ?? "this period"}. A luck or year pillar can flood the house: kidneys, mood, a hearth pushed under. Watch warmth and movement.`,
        });
      }
    }
  }

  alerts.push(...stemComboAlerts(chart));

  if (dominant === "wood" && share.fire < 0.12) {
    alerts.push({
      key: "diaphragm",
      severity: "watch",
      title: "Wood without a chimney",
      body: "Liver Qi wants to rise into Fire. When Fire is thin, the expansion stalls under the chest — the classical diaphragm image. The picture is a conductor, not a clamp. Pulse-reading of that bind belongs to a clinic. This is not a treatment.",
    });
  }

  if (climate.climate === "hot" && HEATING.has(chart.pillars.day.branch.index)) {
    alerts.push({
      key: "pelvis-heat",
      severity: "watch",
      title: "Heat in the lower house",
      body: female
        ? "Hot climate and a Fire day branch: the lower house has no Metal cooler. Classical texts put dryness here. Water and Metal are climate — night, a cooler room — not a dose."
        : "Hot climate and a Fire day branch: the lower house has no Metal cooler. Classical texts put dryness here. Water and Metal are climate — night, a cooler room — not a dose.",
    });
  }

  const organs: OrganCard[] = ELEMENTS.map((el) => {
    let role: OrganCard["role"] = "neutral";
    if (el === dominant && share[el] >= 0.28) role = "overload";
    else if (el === weakest || el === yongShen) role = "support";
    const spec = ORGAN[el];
    const note =
      role === "overload" ? spec.overload : role === "support" ? spec.deplete : spec.tissue;
    return {
      element: el,
      primary: spec.primary,
      tissue: spec.tissue,
      share: share[el],
      role,
      note,
    };
  });

  return {
    ...climate,
    yangShare: share.wood + share.fire,
    yinShare: share.metal + share.water,
    earthShare: share.earth,
    earthBuffer: earthBufferOf(chart),
    vitality: chart.strength.kind,
    vitalityWhy: vitalityWhy(chart.strength.kind),
    dominant,
    weakest,
    yongShen,
    organs,
    dayBranch: dayBranchOf(chart),
    dayMasterBody: dayMasterBodyOf(chart, climate.climate, fireFrameNatal),
    rootCause: rootCauseOf(dominant, weakest),
    alerts,
    bingXin: alerts.some((a) => a.key.startsWith("combo-2-7")),
    geography: geographyOf(chart),
  };
}
