import { findSolarTerm, sunLongitude } from "./astronomy";
import { calculateChart, type BirthInput, type Chart } from "./chart";
import { CITIES, type City } from "./cities";
import { JIE_TERMS } from "./constants";


export function civilParts(timeZone: string, when: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "long",
  }).formatToParts(when);
  const g = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    weekday: g("weekday"),
    date: `${g("year")}-${g("month")}-${g("day")}`,
    time: `${g("hour")}:${g("minute")}`,
    year: Number(g("year")),
    month: Number(g("month")),
    day: Number(g("day")),
    hour: Number(g("hour")),
    minute: Number(g("minute")),
  };
}

export function cityFromBirth(birth?: BirthInput): City {
  const fallback = CITIES.find((c) => c.id === "split-hr") ?? CITIES[0]!;
  if (!birth) return fallback;
  const byLon = CITIES.find((c) => Math.abs(c.lon - birth.longitude) < 0.08);
  if (byLon) return byLon;
  const byTz = CITIES.find((c) => c.tz === birth.timeZone);
  if (byTz) return byTz;
  const name = birth.placeName.split(",")[0]?.trim() || fallback.name;
  return {
    id: "birth",
    name,
    country: "",
    lat: 0,
    lon: birth.longitude,
    tz: birth.timeZone,
  };
}

export function chartOfNow(when: Date, city: City): Chart {
  const civil = civilParts(city.tz, when);
  return calculateChart({
    date: civil.date,
    time: civil.time,
    longitude: city.lon,
    timeZone: city.tz,
    gender: "male",
    placeName: city.country ? `${city.name}, ${city.country}` : city.name,
  });
}

export function jieCalendar(solarYear: number) {
  return JIE_TERMS.map((j) => {
    const gregYear = j.lon === 285 ? solarYear + 1 : solarYear;
    return { ...j, at: findSolarTerm(gregYear, j.lon) };
  });
}

export function sunAt(when: Date): number {
  return sunLongitude(when);
}
