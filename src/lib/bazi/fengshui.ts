import {
  BRANCHES,
  CHANG_SHENG_BRANCH,
  ELEMENTS,
  KE,
  SHENG,
  STEMS,
  growthStage,
  stemOf,
  type Element,
  type StemDef,
  type BranchDef,
} from "./constants";

export type Cardinal = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW" | "center";

export type ColorChip = { name: string; element: Element; swatch: string };

export type Palace = {
  cardinal: Cardinal;
  facingLabel: string;
  deg: number;
  gua: { han: string; name: string };
  element: Element;
};

export const CARDINALS: {
  key: Cardinal;
  label: string;
  short: string;
  deg: number;
  gua: { han: string; name: string };
  element: Element;
}[] = [
  { key: "N", label: "North", short: "N", deg: 0, gua: { han: "坎", name: "Kan · Water" }, element: "water" },
  { key: "NE", label: "Northeast", short: "NE", deg: 45, gua: { han: "艮", name: "Gen · Mountain" }, element: "earth" },
  { key: "E", label: "East", short: "E", deg: 90, gua: { han: "震", name: "Zhen · Thunder" }, element: "wood" },
  { key: "SE", label: "Southeast", short: "SE", deg: 135, gua: { han: "巽", name: "Xun · Wind" }, element: "wood" },
  { key: "S", label: "South", short: "S", deg: 180, gua: { han: "离", name: "Li · Fire" }, element: "fire" },
  { key: "SW", label: "Southwest", short: "SW", deg: 225, gua: { han: "坤", name: "Kun · Earth" }, element: "earth" },
  { key: "W", label: "West", short: "W", deg: 270, gua: { han: "兑", name: "Dui · Lake" }, element: "metal" },
  { key: "NW", label: "Northwest", short: "NW", deg: 315, gua: { han: "乾", name: "Qian · Heaven" }, element: "metal" },
];

export function cardinalLabel(key: Cardinal): string {
  if (key === "center") return "Centre";
  return CARDINALS.find((d) => d.key === key)?.label ?? key;
}

/** Earthly branch → Later Heaven sector (24-mountain grouping). */
const BRANCH_PALACE: Palace[] = [
  { cardinal: "N", facingLabel: "North", deg: 0, gua: { han: "坎", name: "Kan · Water" }, element: "water" },
  { cardinal: "NE", facingLabel: "Northeast", deg: 30, gua: { han: "艮", name: "Gen · Mountain" }, element: "earth" },
  { cardinal: "NE", facingLabel: "Northeast", deg: 60, gua: { han: "艮", name: "Gen · Mountain" }, element: "earth" },
  { cardinal: "E", facingLabel: "East", deg: 90, gua: { han: "震", name: "Zhen · Thunder" }, element: "wood" },
  { cardinal: "SE", facingLabel: "Southeast", deg: 120, gua: { han: "巽", name: "Xun · Wind" }, element: "wood" },
  { cardinal: "SE", facingLabel: "Southeast", deg: 150, gua: { han: "巽", name: "Xun · Wind" }, element: "wood" },
  { cardinal: "S", facingLabel: "South", deg: 180, gua: { han: "离", name: "Li · Fire" }, element: "fire" },
  { cardinal: "SW", facingLabel: "Southwest", deg: 210, gua: { han: "坤", name: "Kun · Earth" }, element: "earth" },
  { cardinal: "SW", facingLabel: "Southwest", deg: 240, gua: { han: "坤", name: "Kun · Earth" }, element: "earth" },
  { cardinal: "W", facingLabel: "West", deg: 270, gua: { han: "兑", name: "Dui · Lake" }, element: "metal" },
  { cardinal: "NW", facingLabel: "Northwest", deg: 300, gua: { han: "乾", name: "Qian · Heaven" }, element: "metal" },
  { cardinal: "NW", facingLabel: "Northwest", deg: 330, gua: { han: "乾", name: "Qian · Heaven" }, element: "metal" },
];

function branchOfStage(stemIndex: number, stageKey: "diWang" | "linGuan"): number {
  for (let i = 0; i < 12; i++) {
    if (growthStage(stemIndex, i).key === stageKey) return i;
  }
  const start = CHANG_SHENG_BRANCH[stemIndex]!;
  const yang = stemOf(stemIndex).polarity === "yang";
  const steps = stageKey === "diWang" ? 4 : 3;
  return yang ? (start + steps) % 12 : (start - steps + 12) % 12;
}

/** Peak (帝旺) — four steps from 长生. Yang walks forward, Yin backward. */
export function peakBranchIndex(stemIndex: number): number {
  return branchOfStage(stemIndex, "diWang");
}

/** Office (临官) — the other strong palace. */
export function officeBranchIndex(stemIndex: number): number {
  return branchOfStage(stemIndex, "linGuan");
}

const C = {
  green: { name: "Green", element: "wood" as const, swatch: "var(--color-chip-green)" },
  teal: { name: "Teal", element: "wood" as const, swatch: "var(--color-chip-teal)" },
  sage: { name: "Sage", element: "wood" as const, swatch: "var(--color-chip-sage)" },
  red: { name: "Red", element: "fire" as const, swatch: "var(--color-chip-red)" },
  orange: { name: "Orange", element: "fire" as const, swatch: "var(--color-chip-coral)" },
  burgundy: { name: "Burgundy", element: "fire" as const, swatch: "var(--color-chip-burgundy)" },
  coral: { name: "Coral", element: "fire" as const, swatch: "var(--color-chip-coral)" },
  brown: { name: "Brown", element: "earth" as const, swatch: "var(--color-chip-terracotta)" },
  yellow: { name: "Yellow", element: "earth" as const, swatch: "var(--color-chip-ochre)" },
  beige: { name: "Beige", element: "earth" as const, swatch: "var(--color-chip-beige)" },
  ochre: { name: "Ochre", element: "earth" as const, swatch: "var(--color-chip-ochre)" },
  terracotta: { name: "Terracotta", element: "earth" as const, swatch: "var(--color-chip-terracotta)" },
  white: { name: "White", element: "metal" as const, swatch: "var(--color-chip-white)" },
  gold: { name: "Gold", element: "metal" as const, swatch: "var(--color-chip-gold)" },
  silver: { name: "Silver", element: "metal" as const, swatch: "var(--color-chip-silver)" },
  grey: { name: "Grey", element: "metal" as const, swatch: "var(--color-chip-grey)" },
  black: { name: "Black", element: "water" as const, swatch: "var(--color-chip-black)" },
  navy: { name: "Navy", element: "water" as const, swatch: "var(--color-chip-navy)" },
  blue: { name: "Blue", element: "water" as const, swatch: "var(--color-chip-navy)" },
  indigo: { name: "Indigo", element: "water" as const, swatch: "var(--color-chip-indigo)" },
};

type StemCopy = {
  colors: ColorChip[];
  avoid: ColorChip[];
  whyFacing: string;
  whyColors: string;
  activities: string;
  desk: string;
};

const STEM_COPY: Record<string, StemCopy> = {
  jia: {
    colors: [C.green, C.black, C.blue, C.red],
    avoid: [C.white, C.grey, C.gold],
    whyFacing:
      "Jia peaks at Mao, the Rabbit — due east, Zhen thunder. Face east at dawn. A west metal wall is a saw on the trunk.",
    whyColors:
      "Green is the self. Black and blue are Water, the parent that feeds the tree. Red is the fire the trunk is allowed to become. White metal is the blade.",
    activities:
      "Founding, planting, directing, walking east in the morning, anything that must be started rather than maintained. Teaching, forestry, publishing, herbal medicine.",
    desk: "Desk faces east. A living plant, not a cut bouquet. Morning light on the work.",
  },
  yi: {
    colors: [C.green, C.teal, C.navy, C.red],
    avoid: [C.white, C.silver],
    whyFacing:
      "Yi walks the twelve stages backward. Peak is Yin, the Tiger — northeast, the wood of Gen. Face northeast. The vine takes the mountain gate, not the east trunk road.",
    whyColors:
      "Green and teal are the vine. Navy is the water in the root. Red is the blossom. Silver metal cuts the tendril.",
    activities:
      "Design, diplomacy, counselling, gardens, the long way around a wall. Keep air moving — stale rooms stiffen a vine. Textiles, interiors, languages.",
    desk: "Desk faces northeast. Soft textiles, a trailing plant, a window that actually opens.",
  },
  bing: {
    colors: [C.red, C.orange, C.green, C.yellow],
    avoid: [C.black, C.navy],
    whyFacing:
      "Bing peaks at Wu, the Horse — due south, Li fire. Face south. The sun needs sky. A north room is a cave it cannot enter.",
    whyColors:
      "Red and orange are the self. Green is Wood, the fuel. Yellow is Earth, the ash you are allowed to become. Black water puts the sun out.",
    activities:
      "Teaching, performance, media, public heat, leadership that works by radiance. South windows. Do not hide the work in a back room.",
    desk: "Desk faces south. Real daylight. A warm lamp for winter. Nothing navy behind the chair.",
  },
  ding: {
    colors: [C.red, C.green, C.brown],
    avoid: [C.black, C.navy],
    whyFacing:
      "Ding walks backward. Peak is Si, the Snake — southeast, Xun wind, where wood still feeds the wick. Face southeast. Not the northeast mountain, and not a north water window.",
    whyColors:
      "Red is the flame. Green is the wick — Wood that feeds Fire. Brown is the stand, the earth the lamp sits on. Black water is a draft that kills the wick.",
    activities:
      "Study, editing, medicine, research, closed-door craft, one real lamp, night reading. Insight rather than blaze.",
    desk: "Desk faces southeast. A lamp that actually glows. A plant (wood) and something earthen — clay, wood, brown cloth.",
  },
  wu: {
    colors: [C.yellow, C.brown, C.red, C.white],
    avoid: [C.green, C.teal],
    whyFacing:
      "Earth follows Fire’s clock. Wu peaks at Wu, the Horse — south, with the sun. Face south. Green-east wood is a root through the mountain.",
    whyColors:
      "Yellow and brown are the self. Red is Fire, the parent that makes earth (ash). White is Metal, what the mountain is allowed to ore. Green wood breaks ground.",
    activities:
      "Institutions, land, holding, administration, being the still point people lean on. Slow is the talent. Stone, ceramics, property.",
    desk: "Desk faces south. Heavy furniture. Clay, stone, ochre. No vine across the table.",
  },
  ji: {
    colors: [C.yellow, C.beige, C.brown, C.red, C.white],
    avoid: [C.green],
    whyFacing:
      "Ji follows Ding’s reverse clock. Peak is Si, the Snake — southeast, the fire-earth turn of the year. Face southeast. A green-east desk is a plough in the crop.",
    whyColors:
      "Yellow, beige and brown are the soil. Red is the fire that cooks in it. White is the grain taken off. Green wood spends the field.",
    activities:
      "Care, hospitality, logistics, feeding a group, growing other people’s lives without disappearing. Kitchen as office is not a joke for Ji.",
    desk: "Desk faces southeast. Ceramic, linen, warm yellow light. Food in the room is medicine, not mess.",
  },
  geng: {
    colors: [C.white, C.gold, C.grey, C.yellow, C.black],
    avoid: [C.red, C.orange],
    whyFacing:
      "Geng peaks at You, the Rooster — due west, Dui lake and the blade of autumn. Face west. A south red room melts the edge.",
    whyColors:
      "White, gold and grey are the metal. Yellow-brown is Earth, the parent that bears ore. Black-blue is Water, what metal is allowed to become. Red fire melts the blade.",
    activities:
      "Law, surgery, audit, engineering, any work where a wrong cut costs. Decide facing west. Steel, accounts, the clean edge.",
    desk: "Desk faces west. Clear surfaces, steel or pale wood, a white wall. No scarlet behind the screen.",
  },
  xin: {
    colors: [C.white, C.silver, C.beige, C.navy],
    avoid: [C.red],
    whyFacing:
      "Xin walks backward. Peak is Shen, the Monkey — southwest, Kun’s metal edge. Face southwest. South fire is a furnace, not a vitrine.",
    whyColors:
      "White and silver are the gem. Beige earth is the matrix. Navy is the water that condenses on metal. Red scratches the polish.",
    activities:
      "Precision crafts: code, jewellery, design, finance of exactness. Rather rare than loud. West-south light, not a spotlight.",
    desk: "Desk faces southwest. One beautiful object, not ten. Pale metal, paper, quiet. Keep red out of the frame.",
  },
  ren: {
    colors: [C.black, C.navy, C.grey, C.green],
    avoid: [C.yellow, C.brown],
    whyFacing:
      "Ren peaks at Zi, the Rat — due north, Kan water. Face north. A southwest earth wall is a dam across the tide.",
    whyColors:
      "Black and navy are the self. Grey-white is Metal, the parent that condenses water. Green is Wood, what the flood is allowed to grow. Yellow earth dams it.",
    activities:
      "Intelligence, research, night work, strategy, systems that move in the dark. North rooms. Diplomacy, shipping, the long brief.",
    desk: "Desk faces north. Dark cloth, water you can hear or see, a metal object. No heap of yellow files as the landscape.",
  },
  gui: {
    colors: [C.black, C.blue, C.silver, C.teal],
    avoid: [C.yellow, C.brown],
    whyFacing:
      "Gui walks backward. Peak is Hai, the Pig — northwest, Qian’s water-heaven. Face northwest. Earth-yellow southwest weather evaporates the mist.",
    whyColors:
      "Ink and pale blue are the dew. Silver is Metal that gathers it. Teal is the wood the spring is allowed to feed. Brown earth drinks it dry.",
    activities:
      "Art, therapy, biology, protection of living systems, work between names. Quiet north-west rooms. Do not force Gui onto a south stage.",
    desk: "Desk faces northwest. A cup of water, silver or glass, a living green thing. Soft light.",
  },
};

export type StemFeng = StemCopy & {
  stem: StemDef;
  facing: Cardinal;
  facingLabel: string;
  degrees: number;
  gua: { han: string; name: string };
  peak: BranchDef;
  office: BranchDef;
  officeFacing: Cardinal;
  officeFacingLabel: string;
  officeGua: { han: string; name: string };
};

export function fengOfStem(stemKey: string): StemFeng {
  const stem = STEMS.find((s) => s.key === stemKey) ?? STEMS[3]!;
  const peakI = peakBranchIndex(stem.index);
  const officeI = officeBranchIndex(stem.index);
  const palace = BRANCH_PALACE[peakI]!;
  const officePal = BRANCH_PALACE[officeI]!;
  const copy = STEM_COPY[stem.key] ?? STEM_COPY.ding!;
  return {
    ...copy,
    stem,
    facing: palace.cardinal,
    facingLabel: palace.facingLabel,
    degrees: palace.deg,
    gua: palace.gua,
    peak: BRANCHES[peakI]!,
    office: BRANCHES[officeI]!,
    officeFacing: officePal.cardinal,
    officeFacingLabel: officePal.facingLabel,
    officeGua: officePal.gua,
  };
}

/** Later Heaven bagua — which rooms a *phase* occupies. Not Peak. */
export const ELEMENT_FENG: Record<
  Element,
  {
    facingLabel: string;
    facings: Cardinal[];
    colors: ColorChip[];
    avoid: ColorChip[];
    note: string;
    geometry: string;
    materials: string;
    organs: string;
    work: string;
    practice: string;
  }
> = {
  wood: {
    facingLabel: "East and southeast",
    facings: ["E", "SE"],
    colors: [C.green, C.teal, C.sage],
    avoid: [C.white, C.grey],
    note: "Zhen thunder and Xun wind. Morning, plants, beginnings — not the Fire palace.",
    geometry: "Tall rectangles, columns, stripes that run up.",
    materials: "Living plants with fleshy leaves, oak or ash, bamboo, raw cotton, linen, rattan.",
    organs: "Liver, gallbladder, tendons, sight.",
    work: "Teaching, research, publishing, forestry, textiles, interiors, herbal medicine, legal counsel.",
    practice: "Dawn walks among trees, stretching, languages, drawing.",
  },
  fire: {
    facingLabel: "South",
    facings: ["S"],
    colors: [C.red, C.burgundy, C.coral],
    avoid: [C.black, C.navy],
    note: "Li fire only. Southeast is Wood (Xun) — fuel for a lamp, not the sun’s own house.",
    geometry: "Triangles, uplighting, a hearth — not a wall of scarlet.",
    materials: "Lamps that throw light up, candles, a fireplace, wool, leather, warm glass.",
    organs: "Heart, small intestine, blood, speech.",
    work: "Media, teaching, performance, hospitality, anything that works by being seen.",
    practice: "Morning sun, presentation, dance, cooking with heat and spice.",
  },
  earth: {
    facingLabel: "Southwest, northeast, and the centre",
    facings: ["SW", "NE", "center"],
    colors: [C.ochre, C.beige, C.terracotta],
    avoid: [C.green, C.teal],
    note: "Kun, Gen, and the middle. South is Fire; southeast is Wood — Earth borrows them, it does not live there.",
    geometry: "Squares, low planes, heavy tables, large tiles.",
    materials: "Stone, granite, unglazed ceramic, terracotta, brick, clay vessels.",
    organs: "Spleen, stomach, flesh, digestion.",
    work: "Land, building, logistics, archives, care of people and of stores.",
    practice: "Pottery, stews, a stable mealtime, the ground under the feet.",
  },
  metal: {
    facingLabel: "West and northwest",
    facings: ["W", "NW"],
    colors: [C.white, C.silver, C.grey],
    avoid: [C.red, C.burgundy],
    note: "Dui lake and Qian heaven. Southwest is Earth (the ore’s parent), not Metal’s own palace.",
    geometry: "Circles, arcs, a clear desk, nothing pointed at the bed.",
    materials: "Brushed steel, brass, bronze, white lacquer, a clock that is exact.",
    organs: "Lungs, large intestine, skin, the nose.",
    work: "Audit, law, surgery, engineering, jewellery, accounts.",
    practice: "Decluttering, strength work, a budget, one beautiful tool.",
  },
  water: {
    facingLabel: "North",
    facings: ["N"],
    colors: [C.navy, C.black, C.indigo],
    avoid: [C.ochre, C.beige, C.terracotta],
    note: "Kan the well. Northwest is Metal (the parent that condenses water), not Water’s own palace.",
    geometry: "Soft edges, a quiet pool, a large unframed mirror — not a yellow dam.",
    materials: "Dark glass, slate, a still bowl of water, a fountain that does not roar.",
    organs: "Kidneys, bladder, marrow, hearing.",
    work: "Research, diplomacy, shipping, counselling, night systems.",
    practice: "Swimming, a river walk, a journal, breath that goes all the way down.",
  },
};

/** When the hostile phase controls the useful one, insert the child of the attacker. */
export function mediator(hostile: Element, useful: Element): Element | null {
  if (KE[hostile] === useful) return SHENG[hostile];
  return null;
}

export function warBridge(a: Element, b: Element): Element | null {
  if (KE[a] === b) return SHENG[a];
  if (KE[b] === a) return SHENG[b];
  return null;
}

const WORD: Record<Element, string> = {
  wood: "Wood",
  fire: "Fire",
  earth: "Earth",
  metal: "Metal",
  water: "Water",
};

/** Tong Guan: two loud phases in Ke — the bridge spends the attacker and feeds the target. */
export function tongGuanElement(scores: Record<Element, number>): {
  element: Element;
  controller: Element;
  controlled: Element;
} | null {
  const ranked = ELEMENTS.slice().sort((a, b) => scores[b] - scores[a]);
  const top = ranked[0]!;
  const second = ranked[1]!;
  const total = ELEMENTS.reduce((s, e) => s + scores[e], 0) || 1;
  if (scores[top] / total < 0.22 || scores[second] / total < 0.2) return null;
  const element = warBridge(top, second);
  if (!element) return null;
  const controller = KE[top] === second ? top : second;
  const controlled = controller === top ? second : top;
  return { element, controller, controlled };
}

export function tongGuanReason(controller: Element, controlled: Element, bridge: Element): string {
  return `${WORD[controller]} and ${WORD[controlled]} are both loud and at war. ${WORD[bridge]} is the bridge: it spends the attacker and feeds the target, so the cut becomes a craft.`;
}

/* ─── Ming Gua / Eight Mansions (Ba Zhai) ─── */

export type KuaNumber = 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;

export type KuaStar = {
  key: "shengQi" | "tianYi" | "yanNian" | "fuWei" | "jueMing" | "wuGui" | "liuSha" | "huoHai";
  han: string;
  name: string;
  kind: "lucky" | "unlucky";
  use: string;
  cardinal: Cardinal;
  label: string;
};

export type MingGua = {
  number: KuaNumber;
  han: string;
  name: string;
  element: Element;
  group: "east" | "west";
  lucky: KuaStar[];
  unlucky: KuaStar[];
};

const KUA_META: Record<KuaNumber, { han: string; name: string; element: Element; group: "east" | "west" }> = {
  1: { han: "坎", name: "Kan", element: "water", group: "east" },
  2: { han: "坤", name: "Kun", element: "earth", group: "west" },
  3: { han: "震", name: "Zhen", element: "wood", group: "east" },
  4: { han: "巽", name: "Xun", element: "wood", group: "east" },
  6: { han: "乾", name: "Qian", element: "metal", group: "west" },
  7: { han: "兑", name: "Dui", element: "metal", group: "west" },
  8: { han: "艮", name: "Gen", element: "earth", group: "west" },
  9: { han: "离", name: "Li", element: "fire", group: "east" },
};

const KUA_DIRS: Record<KuaNumber, Record<KuaStar["key"], Cardinal>> = {
  1: { shengQi: "SE", tianYi: "E", yanNian: "S", fuWei: "N", wuGui: "W", liuSha: "NE", jueMing: "NW", huoHai: "SW" },
  2: { shengQi: "NE", tianYi: "W", yanNian: "NW", fuWei: "SW", wuGui: "E", liuSha: "SE", jueMing: "S", huoHai: "N" },
  3: { shengQi: "S", tianYi: "N", yanNian: "SE", fuWei: "E", wuGui: "SW", liuSha: "NW", jueMing: "NE", huoHai: "W" },
  4: { shengQi: "N", tianYi: "S", yanNian: "E", fuWei: "SE", wuGui: "NW", liuSha: "SW", jueMing: "W", huoHai: "NE" },
  6: { shengQi: "W", tianYi: "NE", yanNian: "SW", fuWei: "NW", wuGui: "SE", liuSha: "E", jueMing: "N", huoHai: "S" },
  7: { shengQi: "NW", tianYi: "SW", yanNian: "NE", fuWei: "W", wuGui: "N", liuSha: "S", jueMing: "E", huoHai: "SE" },
  8: { shengQi: "SW", tianYi: "NW", yanNian: "W", fuWei: "NE", wuGui: "S", liuSha: "N", jueMing: "SE", huoHai: "E" },
  9: { shengQi: "E", tianYi: "SE", yanNian: "N", fuWei: "S", wuGui: "NE", liuSha: "W", jueMing: "SW", huoHai: "NW" },
};

const STAR_META: Record<
  KuaStar["key"],
  { han: string; name: string; kind: "lucky" | "unlucky"; use: string }
> = {
  shengQi: { han: "生气", name: "Life generating", kind: "lucky", use: "The desk. Face this way while you work." },
  tianYi: { han: "天医", name: "Heavenly doctor", kind: "lucky", use: "Sleep and recovery. Head toward this wall." },
  yanNian: { han: "延年", name: "Longevity", kind: "lucky", use: "The couple, the shared table." },
  fuWei: { han: "伏位", name: "Stability", kind: "lucky", use: "Study, storage, sitting still." },
  jueMing: { han: "绝命", name: "Severance", kind: "unlucky", use: "A less favoured sitting. The classical name is total loss — a label, not a curse and not a fact about the building." },
  wuGui: { han: "五鬼", name: "Five disturbances", kind: "unlucky", use: "Traditionally unsettled. Not ghosts, and not a risk score." },
  liuSha: { han: "六煞", name: "Six sharps", kind: "unlucky", use: "A quieter wall. The classical name is six killings — not a threat." },
  huoHai: { han: "祸害", name: "Friction", kind: "unlucky", use: "Less favoured for the desk and the pillow. Not a mishap forecast." },
};

function digitRoot(n: number): number {
  let s = Math.abs(Math.trunc(n));
  while (s > 9) {
    let t = 0;
    while (s > 0) {
      t += s % 10;
      s = Math.floor(s / 10);
    }
    s = t;
  }
  return s;
}

export function kuaNumber(solarYear: number, gender: "male" | "female"): KuaNumber {
  const x = digitRoot(solarYear);
  let k = gender === "male" ? 11 - x : 4 + x;
  if (k === 10) k = 1;
  if (k > 9) k -= 9;
  if (k === 5) k = gender === "male" ? 2 : 8;
  return k as KuaNumber;
}

function starOf(num: KuaNumber, key: KuaStar["key"]): KuaStar {
  const dir = KUA_DIRS[num][key];
  const meta = STAR_META[key];
  return { key, ...meta, cardinal: dir, label: cardinalLabel(dir) };
}

export function mingGuaOf(solarYear: number, gender: "male" | "female"): MingGua {
  const number = kuaNumber(solarYear, gender);
  const meta = KUA_META[number];
  const luckyKeys: KuaStar["key"][] = ["shengQi", "tianYi", "yanNian", "fuWei"];
  const unluckyKeys: KuaStar["key"][] = ["jueMing", "wuGui", "liuSha", "huoHai"];
  return {
    number,
    ...meta,
    lucky: luckyKeys.map((k) => starOf(number, k)),
    unlucky: unluckyKeys.map((k) => starOf(number, k)),
  };
}
