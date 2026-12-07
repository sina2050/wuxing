const J2000 = 2451545.0;

export function toJulianDate(date: Date): number {
  return date.getTime() / 86_400_000 + 2_440_587.5;
}

export function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function rad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Apparent ecliptic longitude of the Sun, degrees. Meeus simplified. */
export function sunLongitude(date: Date): number {
  const jd = toJulianDate(date);
  const T = (jd - J2000) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const Mr = rad(M);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);
  const trueLong = L0 + C;
  const Omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(rad(Omega));
  return norm360(lambda);
}

/** Equation of time in minutes (apparent − mean). */
export function equationOfTimeMinutes(date: Date): number {
  const jd = toJulianDate(date);
  const T = (jd - J2000) / 36525;
  const L0 = rad(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
  const epsilon = rad(23.439291 - 0.0130042 * T);
  const y = Math.tan(epsilon / 2) ** 2;
  const E =
    y * Math.sin(2 * L0) -
    2 * e * Math.sin(M) +
    4 * e * y * Math.sin(M) * Math.cos(2 * L0) -
    0.5 * y * y * Math.sin(4 * L0) -
    1.25 * e * e * Math.sin(2 * M);
  return (4 * E * 180) / Math.PI;
}

/** Offset of a time zone at `utc`, milliseconds east of UTC (CET winter = +3600000). */
export function timeZoneOffsetMs(timeZone: string, utc: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(utc);
  const num = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");
  const asIfUtc = Date.UTC(
    num("year"),
    num("month") - 1,
    num("day"),
    num("hour"),
    num("minute"),
    num("second"),
  );
  return asIfUtc - utc.getTime();
}

/** Interpret a civil wall-clock in `timeZone` as a UTC Date. */
export function zonedCivilToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offset1 = timeZoneOffsetMs(timeZone, new Date(guess));
  let utc = guess - offset1;
  const offset2 = timeZoneOffsetMs(timeZone, new Date(utc));
  if (offset2 !== offset1) utc = guess - offset2;
  return new Date(utc);
}

export type SolarClock = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  /** Fractional hours past local midnight, 0–24. */
  dayHours: number;
};

/**
 * Local apparent solar time at `longitude` degrees east.
 * LAST = UTC + lon/15 hours + EoT.
 */
export function apparentSolarClock(utc: Date, longitude: number): SolarClock {
  const eotHours = equationOfTimeMinutes(utc) / 60;
  const solarMs = utc.getTime() + (longitude / 15 + eotHours) * 3_600_000;
  const d = new Date(solarMs);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const hour = d.getUTCHours();
  const minute = d.getUTCMinutes();
  const second = d.getUTCSeconds();
  const dayHours = hour + minute / 60 + second / 3600;
  return { year, month, day, hour, minute, second, dayHours };
}

export function addCalendarDays(
  year: number,
  month: number,
  day: number,
  delta: number,
): { year: number; month: number; day: number } {
  const dt = new Date(Date.UTC(year, month - 1, day + delta));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

const JIE_APPROX: { lon: number; month: number; day: number }[] = [
  { lon: 315, month: 2, day: 4 },
  { lon: 345, month: 3, day: 6 },
  { lon: 15, month: 4, day: 5 },
  { lon: 45, month: 5, day: 6 },
  { lon: 75, month: 6, day: 6 },
  { lon: 105, month: 7, day: 7 },
  { lon: 135, month: 8, day: 8 },
  { lon: 165, month: 9, day: 8 },
  { lon: 195, month: 10, day: 8 },
  { lon: 225, month: 11, day: 7 },
  { lon: 255, month: 12, day: 7 },
  { lon: 285, month: 1, day: 6 },
];

function lonDelta(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

/** UTC instant when the Sun reaches `targetLon` near the given year. */
export function findSolarTerm(gregYear: number, targetLon: number): Date {
  const approx = JIE_APPROX.find((j) => j.lon === targetLon)!;
  let year = gregYear;
  if (targetLon === 285) {
    // Minor Cold sits in January of the gregorian year after Li Chun of (year-1).
    year = gregYear;
  }
  const start = Date.UTC(year, approx.month - 1, approx.day - 3);
  const end = Date.UTC(year, approx.month - 1, approx.day + 4);
  let lo = start;
  let hi = end;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const lambda = sunLongitude(new Date(mid));
    if (lonDelta(lambda, targetLon) > 0) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

/** Li Chun (315°) of a gregorian year — around 3–5 February. */
export function liChunOf(gregYear: number): Date {
  return findSolarTerm(gregYear, 315);
}

export function monthBranchFromLongitude(lambda: number): number {
  const shifted = (lambda - 315 + 360) % 360;
  const idx = Math.floor(shifted / 30);
  return (2 + idx) % 12;
}

export function jieForLongitude(lambda: number) {
  const branch = monthBranchFromLongitude(lambda);
  return JIE_APPROX.find((_, i) => {
    const b = (2 + i) % 12;
    return b === branch;
  });
}

export function formatIsoMinutes(date: Date): string {
  return date.toISOString().slice(0, 16).replace("T", " ");
}
