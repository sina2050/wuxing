import type { Person } from "./types";
import type { RelationKey } from "./relations";
import type { Gender } from "./chart";

function sample(
  id: string,
  name: string,
  relation: RelationKey,
  date: string,
  time: string,
  gender: Gender,
  isMe = false,
): Person {
  return {
    id,
    name,
    relation,
    isMe,
    createdAt: 0,
    birth: {
      date,
      time,
      timeUnknown: false,
      longitude: 16.4402,
      timeZone: "Europe/Zagreb",
      gender,
      placeName: "Split, Croatia",
    },
  };
}

export const SAMPLE_SELF = sample("sample-self", "Alex", "self", "1984-08-27", "08:00", "male", true);
export const SAMPLE_PARTNER = sample("sample-partner", "Elena", "partner", "1986-04-12", "06:40", "female");
export const SAMPLE_BOSS = sample("sample-boss", "Henrik", "boss", "1968-11-08", "09:15", "male");
export const SAMPLE_COLLEAGUE = sample("sample-colleague", "Iva", "colleague", "1991-06-21", "14:20", "female");
export const SAMPLE_CRUSH = sample("sample-crush", "Lana", "crush", "1992-09-09", "19:40", "female");

export const SAMPLES_FOR: Record<"family" | "work" | "romance", Person[]> = {
  family: [SAMPLE_PARTNER],
  work: [SAMPLE_BOSS, SAMPLE_COLLEAGUE],
  romance: [SAMPLE_CRUSH],
};

export function isSample(person: Person): boolean {
  return person.id.startsWith("sample-");
}
