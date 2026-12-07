import book from "./book.json";

export type PoemBlock = { kind: "verse" | "prose"; text: string };

export type Poem = {
  id: string;
  n: number;
  part: number;
  title: string;
  by: string;
  message: string;
  blocks: PoemBlock[];
};

export type PoemPart = {
  id: number;
  title: string;
  paragraphs: string[];
};

export const PARTS: PoemPart[] = book.parts;
export const POEMS: Poem[] = book.poems as Poem[];

const SHORT = ["Ancient", "Empire", "Tang", "After 755", "Song", "Late"] as const;

export function partOf(id: number): PoemPart | undefined {
  return PARTS.find((p) => p.id === id);
}

export function partShort(id: number): string {
  return SHORT[id - 1] ?? `Part ${id}`;
}

export function poemById(id: string): Poem | undefined {
  return POEMS.find((p) => p.id === id);
}

/** Local calendar date, matching the source anthology: UTC day-number mod 150. */
export function poemOfDay(year: number, month: number, day: number): Poem {
  const n = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  const i = ((n % POEMS.length) + POEMS.length) % POEMS.length;
  return POEMS[i]!;
}

export function poemVerse(poem: Poem): string | null {
  return poem.blocks.find((b) => b.kind === "verse")?.text ?? null;
}

export function neighbors(poem: Poem): { prev?: Poem; next?: Poem } {
  const i = POEMS.findIndex((p) => p.id === poem.id);
  return { prev: POEMS[i - 1], next: POEMS[i + 1] };
}
