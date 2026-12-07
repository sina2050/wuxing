import { ELEMENTS, type Element } from "@/lib/bazi/constants";
import { POEMS, type Poem } from "@/lib/poems";

/**
 * Poems have no classical phase tag. Each one is placed with the phase its
 * English images mention most (spring/willow, frost/west, river/moon, …).
 * A shared image, not a claim about the poet.
 */
const LEXICON: Record<Element, readonly string[]> = {
  wood: [
    "spring", "east", "willow", "pine", "bamboo", "blossom", "blossoms", "flower", "flowers",
    "leaf", "leaves", "grass", "garden", "tree", "trees", "forest", "peach", "vine", "vines",
    "grove", "sprout", "green", "bud", "buds", "oriole", "growth", "growing", "branch",
    "branches", "wood", "timber", "thicket",
  ],
  fire: [
    "summer", "south", "sun", "sunlight", "flame", "flames", "fire", "fires", "heat", "lamp",
    "lamps", "red", "noon", "blaze", "blazing", "burn", "burning", "bright", "brightness",
    "glow", "torch", "candle", "candles", "warm", "warmth", "crimson", "scarlet", "radiant",
    "phoenix", "hearth",
  ],
  earth: [
    "field", "fields", "soil", "earth", "mountain", "mountains", "yellow", "harvest", "village",
    "dust", "grain", "hill", "hills", "plain", "plains", "farm", "farmland", "loam", "thresh",
    "centre", "center", "acre", "acres", "ridge", "homestead", "clay",
  ],
  metal: [
    "autumn", "west", "white", "frost", "sword", "swords", "jade", "gold", "golden", "blade",
    "blades", "steel", "silver", "iron", "jewel", "chill", "bell", "bells", "armor", "armour",
    "axe", "knife", "mirror", "crystal",
  ],
  water: [
    "winter", "north", "river", "rivers", "rain", "sea", "mist", "snow", "wave", "waves",
    "lake", "lakes", "boat", "boats", "stream", "streams", "dew", "flood", "water", "waters",
    "ocean", "moon", "moonlight", "ice", "brook", "creek", "tide", "shore", "ferry", "rainy",
  ],
};

export type PoemPlace = { element: Element; score: number };

function countWord(text: string, word: string): number {
  const matched = text.match(new RegExp(`\\b${word}\\b`, "g"));
  return matched ? matched.length : 0;
}

function scoreOf(poem: Poem, element: Element): number {
  const title = poem.title.toLowerCase();
  const body = [poem.message, ...poem.blocks.map((block) => block.text)].join("\n").toLowerCase();
  let score = 0;
  for (const word of LEXICON[element]) {
    score += countWord(title, word) * 3 + countWord(body, word);
  }
  return score;
}

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const placed = new Map<string, PoemPlace>();
const lists: Record<Element, Poem[]> = {
  wood: [],
  fire: [],
  earth: [],
  metal: [],
  water: [],
};

{
  const counts: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const pending: Poem[] = [];

  for (const poem of POEMS) {
    let best: Element = "wood";
    let bestScore = 0;
    for (const element of ELEMENTS) {
      const score = scoreOf(poem, element);
      if (score > bestScore) {
        best = element;
        bestScore = score;
      }
    }
    if (bestScore <= 0) {
      pending.push(poem);
      continue;
    }
    placed.set(poem.id, { element: best, score: bestScore });
    counts[best] += 1;
  }

  for (const poem of pending) {
    let element: Element = "wood";
    let least = Infinity;
    for (const candidate of ELEMENTS) {
      if (counts[candidate] < least) {
        least = counts[candidate];
        element = candidate;
      }
    }
    placed.set(poem.id, { element, score: 0 });
    counts[element] += 1;
  }

  for (const poem of POEMS) {
    lists[placed.get(poem.id)!.element].push(poem);
  }
  for (const element of ELEMENTS) {
    lists[element].sort((a, b) => {
      const delta = placed.get(b.id)!.score - placed.get(a.id)!.score;
      return delta || a.n - b.n;
    });
  }
}

export function phaseOf(poem: Poem): Element {
  return placed.get(poem.id)?.element ?? "earth";
}

export function poemsOf(element: Element): Poem[] {
  return lists[element];
}

/** Stable pick so the same chart always meets the same poem. */
export function poemForSeed(element: Element, seed: string): Poem {
  const all = lists[element];
  const strong = all.filter((poem) => (placed.get(poem.id)?.score ?? 0) >= 2);
  const pool = strong.length >= 3 ? strong : all;
  return pool[hash(seed) % pool.length]!;
}
