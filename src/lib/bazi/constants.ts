export type Element = "wood" | "fire" | "earth" | "metal" | "water";
export type Polarity = "yang" | "yin";
export type HiddenWeight = "ben" | "zhong" | "yu";

export type StemDef = {
  index: number;
  key: string;
  han: string;
  pinyin: string;
  name: string;
  element: Element;
  polarity: Polarity;
  image: string;
};

export type BranchDef = {
  index: number;
  key: string;
  han: string;
  pinyin: string;
  animal: string;
  element: Element;
  polarity: Polarity;
};

export const STEMS: StemDef[] = [
  { index: 0, key: "jia", han: "甲", pinyin: "Jiǎ", name: "Yang Wood", element: "wood", polarity: "yang", image: "trunk" },
  { index: 1, key: "yi", han: "乙", pinyin: "Yǐ", name: "Yin Wood", element: "wood", polarity: "yin", image: "vine" },
  { index: 2, key: "bing", han: "丙", pinyin: "Bǐng", name: "Yang Fire", element: "fire", polarity: "yang", image: "sun" },
  { index: 3, key: "ding", han: "丁", pinyin: "Dīng", name: "Yin Fire", element: "fire", polarity: "yin", image: "lamp" },
  { index: 4, key: "wu", han: "戊", pinyin: "Wù", name: "Yang Earth", element: "earth", polarity: "yang", image: "mountain" },
  { index: 5, key: "ji", han: "己", pinyin: "Jǐ", name: "Yin Earth", element: "earth", polarity: "yin", image: "soil" },
  { index: 6, key: "geng", han: "庚", pinyin: "Gēng", name: "Yang Metal", element: "metal", polarity: "yang", image: "ore" },
  { index: 7, key: "xin", han: "辛", pinyin: "Xīn", name: "Yin Metal", element: "metal", polarity: "yin", image: "jewel" },
  { index: 8, key: "ren", han: "壬", pinyin: "Rén", name: "Yang Water", element: "water", polarity: "yang", image: "ocean" },
  { index: 9, key: "gui", han: "癸", pinyin: "Guǐ", name: "Yin Water", element: "water", polarity: "yin", image: "dew" },
];

export const BRANCHES: BranchDef[] = [
  { index: 0, key: "zi", han: "子", pinyin: "Zǐ", animal: "Rat", element: "water", polarity: "yang" },
  { index: 1, key: "chou", han: "丑", pinyin: "Chǒu", animal: "Ox", element: "earth", polarity: "yin" },
  { index: 2, key: "yin", han: "寅", pinyin: "Yín", animal: "Tiger", element: "wood", polarity: "yang" },
  { index: 3, key: "mao", han: "卯", pinyin: "Mǎo", animal: "Rabbit", element: "wood", polarity: "yin" },
  { index: 4, key: "chen", han: "辰", pinyin: "Chén", animal: "Dragon", element: "earth", polarity: "yang" },
  { index: 5, key: "si", han: "巳", pinyin: "Sì", animal: "Snake", element: "fire", polarity: "yang" },
  { index: 6, key: "wu", han: "午", pinyin: "Wǔ", animal: "Horse", element: "fire", polarity: "yin" },
  { index: 7, key: "wei", han: "未", pinyin: "Wèi", animal: "Goat", element: "earth", polarity: "yin" },
  { index: 8, key: "shen", han: "申", pinyin: "Shēn", animal: "Monkey", element: "metal", polarity: "yang" },
  { index: 9, key: "you", han: "酉", pinyin: "Yǒu", animal: "Rooster", element: "metal", polarity: "yin" },
  { index: 10, key: "xu", han: "戌", pinyin: "Xū", animal: "Dog", element: "earth", polarity: "yang" },
  { index: 11, key: "hai", han: "亥", pinyin: "Hài", animal: "Pig", element: "water", polarity: "yin" },
];

export const ELEMENTS: Element[] = ["wood", "fire", "earth", "metal", "water"];

export const ELEMENT_LABEL: Record<Element, string> = {
  wood: "Wood",
  fire: "Fire",
  earth: "Earth",
  metal: "Metal",
  water: "Water",
};

export const ELEMENT_HAN: Record<Element, string> = {
  wood: "木",
  fire: "火",
  earth: "土",
  metal: "金",
  water: "水",
};

export const ELEMENT_VECTOR: Record<Element, string> = {
  wood: "Up and out · Spring · East",
  fire: "Radiant rise · Summer · South",
  earth: "Centering · Transitions · Middle",
  metal: "Inward crystallize · Autumn · West",
  water: "Descent and gather · Winter · North",
};

/** Generating (Sheng): each produces the next. */
export const SHENG: Record<Element, Element> = {
  wood: "fire",
  fire: "earth",
  earth: "metal",
  metal: "water",
  water: "wood",
};

/** Controlling (Ke): each regulates the next. */
export const KE: Record<Element, Element> = {
  wood: "earth",
  earth: "water",
  water: "fire",
  fire: "metal",
  metal: "wood",
};

export function generates(a: Element, b: Element): boolean {
  return SHENG[a] === b;
}

export function controls(a: Element, b: Element): boolean {
  return KE[a] === b;
}

export function parentOf(el: Element): Element {
  return ELEMENTS.find((e) => SHENG[e] === el)!;
}

export const HIDDEN_STEMS: Record<number, { stem: number; weight: HiddenWeight }[]> = {
  0: [{ stem: 9, weight: "ben" }],
  1: [
    { stem: 5, weight: "ben" },
    { stem: 9, weight: "zhong" },
    { stem: 7, weight: "yu" },
  ],
  2: [
    { stem: 0, weight: "ben" },
    { stem: 2, weight: "zhong" },
    { stem: 4, weight: "yu" },
  ],
  3: [{ stem: 1, weight: "ben" }],
  4: [
    { stem: 4, weight: "ben" },
    { stem: 1, weight: "zhong" },
    { stem: 9, weight: "yu" },
  ],
  5: [
    { stem: 2, weight: "ben" },
    { stem: 6, weight: "zhong" },
    { stem: 4, weight: "yu" },
  ],
  6: [
    { stem: 3, weight: "ben" },
    { stem: 5, weight: "zhong" },
  ],
  7: [
    { stem: 5, weight: "ben" },
    { stem: 3, weight: "zhong" },
    { stem: 1, weight: "yu" },
  ],
  8: [
    { stem: 6, weight: "ben" },
    { stem: 8, weight: "zhong" },
    { stem: 4, weight: "yu" },
  ],
  9: [{ stem: 7, weight: "ben" }],
  10: [
    { stem: 4, weight: "ben" },
    { stem: 7, weight: "zhong" },
    { stem: 3, weight: "yu" },
  ],
  11: [
    { stem: 8, weight: "ben" },
    { stem: 0, weight: "zhong" },
  ],
};

export const HIDDEN_WEIGHT_VALUE: Record<HiddenWeight, number> = {
  ben: 100,
  zhong: 60,
  yu: 30,
};

/** Five Tigers: year stem → Tiger (Yin) month stem. */
export const FIVE_TIGERS: Record<number, number> = {
  0: 2, 5: 2,
  1: 4, 6: 4,
  2: 6, 7: 6,
  3: 8, 8: 8,
  4: 0, 9: 0,
};

/** Five Rats: day stem → Rat (Zi) hour stem. */
export const FIVE_RATS: Record<number, number> = {
  0: 0, 5: 0,
  1: 2, 6: 2,
  2: 4, 7: 4,
  3: 6, 8: 6,
  4: 8, 9: 8,
};

/** Major solar terms (Jie) that open each BaZi month. Longitude → branch. */
export const JIE_TERMS: { lon: number; branch: number; name: string; han: string }[] = [
  { lon: 315, branch: 2, name: "Start of Spring", han: "立春" },
  { lon: 345, branch: 3, name: "Insects Awaken", han: "驚蟄" },
  { lon: 15, branch: 4, name: "Clear and Bright", han: "清明" },
  { lon: 45, branch: 5, name: "Start of Summer", han: "立夏" },
  { lon: 75, branch: 6, name: "Grain in Ear", han: "芒种" },
  { lon: 105, branch: 7, name: "Slight Heat", han: "小暑" },
  { lon: 135, branch: 8, name: "Start of Autumn", han: "立秋" },
  { lon: 165, branch: 9, name: "White Dew", han: "白露" },
  { lon: 195, branch: 10, name: "Cold Dew", han: "寒露" },
  { lon: 225, branch: 11, name: "Start of Winter", han: "立冬" },
  { lon: 255, branch: 0, name: "Major Snow", han: "大雪" },
  { lon: 285, branch: 1, name: "Minor Cold", han: "小寒" },
];

export const HOUR_RANGES: { branch: number; start: number; end: number; label: string }[] = [
  { branch: 0, start: 23, end: 1, label: "23:00–01:00" },
  { branch: 1, start: 1, end: 3, label: "01:00–03:00" },
  { branch: 2, start: 3, end: 5, label: "03:00–05:00" },
  { branch: 3, start: 5, end: 7, label: "05:00–07:00" },
  { branch: 4, start: 7, end: 9, label: "07:00–09:00" },
  { branch: 5, start: 9, end: 11, label: "09:00–11:00" },
  { branch: 6, start: 11, end: 13, label: "11:00–13:00" },
  { branch: 7, start: 13, end: 15, label: "13:00–15:00" },
  { branch: 8, start: 15, end: 17, label: "15:00–17:00" },
  { branch: 9, start: 17, end: 19, label: "17:00–19:00" },
  { branch: 10, start: 19, end: 21, label: "19:00–21:00" },
  { branch: 11, start: 21, end: 23, label: "21:00–23:00" },
];

export const STAGES = [
  { key: "changSheng", name: "Birth", han: "长生", score: 8 },
  { key: "muYu", name: "Bath", han: "沐浴", score: 4 },
  { key: "guanDai", name: "Attire", han: "冠带", score: 6 },
  { key: "linGuan", name: "Office", han: "临官", score: 9 },
  { key: "diWang", name: "Peak", han: "帝旺", score: 10 },
  { key: "shuai", name: "Decline", han: "衰", score: 5 },
  { key: "bing", name: "Sickness", han: "病", score: 3 },
  { key: "si", name: "Death", han: "死", score: 1 },
  { key: "mu", name: "Grave", han: "墓", score: 2 },
  { key: "jue", name: "Extinct", han: "绝", score: 0 },
  { key: "tai", name: "Womb", han: "胎", score: 2 },
  { key: "yang", name: "Nourish", han: "养", score: 3 },
] as const;

/** Chang Sheng branch for each stem. Yang walks forward, Yin walks backward. */
export const CHANG_SHENG_BRANCH: number[] = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

export const STEM_COMBINATIONS: { a: number; b: number; result: Element; name: string }[] = [
  { a: 0, b: 5, result: "earth", name: "Jia–Ji combine to Earth" },
  { a: 1, b: 6, result: "metal", name: "Yi–Geng combine to Metal" },
  { a: 2, b: 7, result: "water", name: "Bing–Xin combine to Water" },
  { a: 3, b: 8, result: "wood", name: "Ding–Ren combine to Wood" },
  { a: 4, b: 9, result: "fire", name: "Wu–Gui combine to Fire" },
];

export const BRANCH_HARMONIES: { a: number; b: number; result: Element; name: string }[] = [
  { a: 0, b: 1, result: "earth", name: "Rat–Ox six harmony (Earth)" },
  { a: 2, b: 11, result: "wood", name: "Tiger–Pig six harmony (Wood)" },
  { a: 3, b: 10, result: "fire", name: "Rabbit–Dog six harmony (Fire)" },
  { a: 4, b: 9, result: "metal", name: "Dragon–Rooster six harmony (Metal)" },
  { a: 5, b: 8, result: "water", name: "Snake–Monkey six harmony (Water)" },
  { a: 6, b: 7, result: "fire", name: "Horse–Goat six harmony (Fire/Earth)" },
];

export const BRANCH_CLASHES: { a: number; b: number; name: string }[] = [
  { a: 0, b: 6, name: "Rat–Horse clash (Water vs Fire)" },
  { a: 1, b: 7, name: "Ox–Goat clash (wet vs dry Earth)" },
  { a: 2, b: 8, name: "Tiger–Monkey clash (Wood vs Metal)" },
  { a: 3, b: 9, name: "Rabbit–Rooster clash (Wood vs Metal)" },
  { a: 4, b: 10, name: "Dragon–Dog clash (Earth vaults)" },
  { a: 5, b: 11, name: "Snake–Pig clash (Fire vs Water)" },
];

/** 六害 — six harms. */
export const BRANCH_HARMS: { a: number; b: number; name: string }[] = [
  { a: 0, b: 7, name: "Rat–Goat harm" },
  { a: 1, b: 6, name: "Ox–Horse harm" },
  { a: 2, b: 5, name: "Tiger–Snake harm" },
  { a: 3, b: 4, name: "Rabbit–Dragon harm" },
  { a: 8, b: 11, name: "Monkey–Pig harm" },
  { a: 9, b: 10, name: "Rooster–Dog harm" },
];

/** 三刑. The Rat–Rabbit set is a pair; the others are frames of three. */
export const BRANCH_PUNISHMENTS: { branches: number[]; name: string }[] = [
  { branches: [2, 5, 8], name: "Tiger–Snake–Monkey punishment" },
  { branches: [1, 10, 7], name: "Ox–Dog–Goat punishment" },
  { branches: [0, 3], name: "Rat–Rabbit punishment" },
];

/** 自刑 — Chen, Horse, Rooster, Pig punish themselves when repeated. */
export const SELF_PUNISH_BRANCHES = new Set([4, 6, 9, 11]);

export const TRIPLE_HARMONIES: { branches: number[]; result: Element; name: string }[] = [
  { branches: [11, 3, 7], result: "wood", name: "Pig–Rabbit–Goat Wood frame" },
  { branches: [2, 6, 10], result: "fire", name: "Tiger–Horse–Dog Fire frame" },
  { branches: [5, 9, 1], result: "metal", name: "Snake–Rooster–Ox Metal frame" },
  { branches: [8, 0, 4], result: "water", name: "Monkey–Rat–Dragon Water frame" },
];

export const SEASON_COMMAND: Record<number, Element> = {
  2: "wood",
  3: "wood",
  4: "earth",
  5: "fire",
  6: "fire",
  7: "earth",
  8: "metal",
  9: "metal",
  10: "earth",
  11: "water",
  0: "water",
  1: "earth",
};

export const WINTER_MONTHS = new Set([11, 0, 1]);
export const SUMMER_MONTHS = new Set([5, 6, 7]);

export type TenGodKey =
  | "biJian"
  | "jieCai"
  | "shiShen"
  | "shangGuan"
  | "pianCai"
  | "zhengCai"
  | "qiSha"
  | "zhengGuan"
  | "pianYin"
  | "zhengYin";

export const TEN_GODS: Record<TenGodKey, { name: string; han: string; group: string; short: string }> = {
  biJian: { name: "Friend", han: "比肩", group: "Peers", short: "Peer" },
  jieCai: { name: "Rob Wealth", han: "劫财", group: "Peers", short: "Rival" },
  shiShen: { name: "Eating God", han: "食神", group: "Output", short: "Talent" },
  shangGuan: { name: "Hurting Officer", han: "伤官", group: "Output", short: "Voice" },
  pianCai: { name: "Indirect Wealth", han: "偏财", group: "Wealth", short: "Windfall" },
  zhengCai: { name: "Direct Wealth", han: "正财", group: "Wealth", short: "Earned" },
  qiSha: { name: "Seven Killings", han: "七杀", group: "Authority", short: "War" },
  zhengGuan: { name: "Direct Officer", han: "正官", group: "Authority", short: "Office" },
  pianYin: { name: "Indirect Resource", han: "偏印", group: "Resource", short: "Unorthodox" },
  zhengYin: { name: "Direct Resource", han: "正印", group: "Resource", short: "Study" },
};

export function stemOf(index: number): StemDef {
  return STEMS[((index % 10) + 10) % 10]!;
}

export function branchOf(index: number): BranchDef {
  return BRANCHES[((index % 12) + 12) % 12]!;
}

export function tenGod(dayStem: number, otherStem: number): TenGodKey {
  const dm = stemOf(dayStem);
  const ot = stemOf(otherStem);
  const samePol = dm.polarity === ot.polarity;
  if (ot.element === dm.element) return samePol ? "biJian" : "jieCai";
  if (generates(dm.element, ot.element)) return samePol ? "shiShen" : "shangGuan";
  if (controls(dm.element, ot.element)) return samePol ? "pianCai" : "zhengCai";
  if (controls(ot.element, dm.element)) return samePol ? "qiSha" : "zhengGuan";
  return samePol ? "pianYin" : "zhengYin";
}

export function growthStage(stemIndex: number, branchIndex: number) {
  const start = CHANG_SHENG_BRANCH[stemIndex]!;
  const yang = stemOf(stemIndex).polarity === "yang";
  const steps = yang
    ? (branchIndex - start + 12) % 12
    : (start - branchIndex + 12) % 12;
  return STAGES[steps]!;
}

export function hourBranchFromSolar(hour: number, minute: number): number {
  const h = hour + minute / 60;
  if (h >= 23 || h < 1) return 0;
  return Math.floor((h + 1) / 2);
}

export function pairLabel(stemIndex: number, branchIndex: number): string {
  const s = stemOf(stemIndex);
  const b = branchOf(branchIndex);
  return `${s.han}${b.han} ${s.pinyin} ${b.animal}`;
}
