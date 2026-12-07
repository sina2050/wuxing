export type RelationKey =
  | "self"
  | "partner"
  | "child"
  | "parent"
  | "sibling"
  | "colleague"
  | "boss"
  | "crush"
  | "other";

export type CircleKey = "self" | "family" | "work" | "romance" | "other";

export type RelationDef = {
  key: RelationKey;
  label: string;
  circle: CircleKey;
  hint: string;
};

export const RELATIONS: RelationDef[] = [
  { key: "self", label: "You", circle: "self", hint: "Your own chart — the reference for every comparison." },
  { key: "partner", label: "Partner", circle: "family", hint: "Spouse or long companion. Day branches are the marriage palace." },
  { key: "child", label: "Child", circle: "family", hint: "Son or daughter. The hour pillar speaks of children and late craft." },
  { key: "parent", label: "Parent", circle: "family", hint: "Mother or father. The year and month hold ancestry and the first climate." },
  { key: "sibling", label: "Sibling", circle: "family", hint: "Brother or sister. Peer gods and the same childhood weather." },
  { key: "colleague", label: "Colleague", circle: "work", hint: "Someone beside you at work. Peers, output, shared season." },
  { key: "boss", label: "Boss", circle: "work", hint: "A superior. Authority gods decide whether the office feeds or crushes." },
  { key: "crush", label: "Crush", circle: "romance", hint: "Attraction before the house is built. Wealth and officer currents, day branch weather." },
  { key: "other", label: "Other", circle: "other", hint: "A friend, client, or anyone you need to read against yourself." },
];

export const CIRCLES: { key: CircleKey | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "self", label: "You" },
  { key: "family", label: "Family" },
  { key: "work", label: "Work" },
  { key: "romance", label: "Romance" },
  { key: "other", label: "Other" },
];

export function relationOf(key: RelationKey | undefined): RelationDef {
  return RELATIONS.find((r) => r.key === key) ?? RELATIONS[RELATIONS.length - 1]!;
}

export function circleOf(key: RelationKey | undefined): CircleKey {
  return relationOf(key).circle;
}

export function defaultRelationForCircle(circle: CircleKey | "all"): RelationKey {
  if (circle === "self") return "self";
  if (circle === "family") return "partner";
  if (circle === "work") return "colleague";
  if (circle === "romance") return "crush";
  return "other";
}
