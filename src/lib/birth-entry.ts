export type DateRead =
  | { kind: "empty" }
  | { kind: "partial" }
  | { kind: "ok"; iso: string }
  | { kind: "invalid"; message: string };

export type TimeRead =
  | { kind: "empty" }
  | { kind: "partial" }
  | { kind: "ok"; value: string }
  | { kind: "invalid"; message: string };

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Turn typed digits or 28/02/1981, 28-02-1981, 28.02.1981 into 28.02.1981 as the user types. */
export function formatBirthDate(raw: string, deleting = false): string {
  const cleaned = raw
    .replace(/[^\d./\-]/g, "")
    .replace(/[/\-]/g, ".")
    .replace(/\.{2,}/g, ".");
  if (!cleaned.includes(".")) {
    const digits = cleaned.slice(0, 8);
    const out =
      digits.length > 4
        ? `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`
        : digits.length > 2
          ? `${digits.slice(0, 2)}.${digits.slice(2)}`
          : digits;
    if (!deleting && (digits.length === 2 || digits.length === 4)) return `${out}.`;
    return out;
  }

  const ends = cleaned.endsWith(".");
  const segs = cleaned.split(".");
  const day = (segs[0] ?? "").slice(0, 2);
  const month = (segs[1] ?? "").slice(0, 2);
  const year = (segs[2] ?? "").slice(0, 4);
  if (!day && ends) return "";
  if (segs.length <= 2) {
    if (ends) return `${day}.`;
    if (!deleting && month.length === 2) return `${day}.${month}.`;
    return `${day}.${month}`;
  }
  return `${day}.${month}.${year}`;
}

export function parseBirthDate(text: string): DateRead {
  const trimmed = text.trim().replace(/[/\-]/g, ".").replace(/\.+$/, "");
  if (!trimmed) return { kind: "empty" };

  const dotted = trimmed.match(/^(\d{1,2})\.(\d{1,2})\.(\d{1,4})$/);
  if (dotted) {
    if (dotted[3].length < 4) return { kind: "partial" };
    return validateDate(Number(dotted[1]), Number(dotted[2]), Number(dotted[3]));
  }

  if (/^\d+$/.test(trimmed)) {
    if (trimmed.length < 8) return { kind: "partial" };
    if (trimmed.length === 8) {
      return validateDate(Number(trimmed.slice(0, 2)), Number(trimmed.slice(2, 4)), Number(trimmed.slice(4)));
    }
  }

  if (trimmed.includes(".") && /\d{4}$/.test(trimmed)) {
    return {
      kind: "invalid",
      message: "Use the birth date as day.month.year, for example 28.02.1981.",
    };
  }
  return { kind: "partial" };
}

function validateDate(day: number, month: number, year: number): DateRead {
  if (month < 1 || month > 12) {
    return { kind: "invalid", message: `${month} is not a month. Use a month from 1 to 12.` };
  }
  if (day < 1 || day > 31) {
    return { kind: "invalid", message: `${day} is not a day of the month.` };
  }
  if (year < 1800 || year > 2200) {
    return { kind: "invalid", message: `${year} is outside 1800–2200.` };
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
    return {
      kind: "invalid",
      message: `${day} ${MONTHS[month - 1]} is not a real date. Use a day that exists in that month.`,
    };
  }
  return {
    kind: "ok",
    iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

export function isoToDots(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return "";
  return `${d}.${m}.${y}`;
}

export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Turn typed digits or 14:30 / 14.30 into 14:30 as the user types. */
export function formatBirthTime(raw: string, deleting = false): string {
  const cleaned = raw
    .replace(/[^\d:.]/g, "")
    .replace(/\./g, ":")
    .replace(/:{2,}/g, ":");
  if (!cleaned.includes(":")) {
    const digits = cleaned.slice(0, 4);
    const out = digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
    if (!deleting && digits.length === 2) return `${out}:`;
    return out;
  }
  const ends = cleaned.endsWith(":");
  const segs = cleaned.split(":");
  const hh = (segs[0] ?? "").slice(0, 2);
  const mm = (segs[1] ?? "").slice(0, 2);
  if (!hh && ends) return "";
  if (segs.length <= 2 && ends && !mm) return `${hh}:`;
  return `${hh}:${mm}`;
}

export function parseBirthTime(text: string): TimeRead {
  const trimmed = text.trim().replace(/\./g, ":").replace(/:+$/, "");
  if (!trimmed) return { kind: "empty" };
  const clock = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (clock) return validateTime(Number(clock[1]), Number(clock[2]));
  if (/^\d{1,4}$/.test(trimmed)) {
    if (trimmed.length < 4) return { kind: "partial" };
    return validateTime(Number(trimmed.slice(0, 2)), Number(trimmed.slice(2)));
  }
  if (/^\d{1,2}:\d{0,1}$/.test(trimmed)) return { kind: "partial" };
  return {
    kind: "invalid",
    message: "Use the birth time as hours and minutes, for example 14:30.",
  };
}

function validateTime(hour: number, minute: number): TimeRead {
  if (hour > 23 || minute > 59 || hour < 0 || minute < 0) {
    const label = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    return {
      kind: "invalid",
      message: `${label} is not a real time. Use hours 00–23 and minutes 00–59.`,
    };
  }
  return { kind: "ok", value: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}` };
}

/** Keep a partial entry. A valid time, or three digits such as 930, becomes HH:MM. */
export function finishBirthTime(text: string): string {
  const digits = text.replace(/\D/g, "");
  if (digits.length === 3 && !text.includes(":") && !text.includes(".")) {
    const read = validateTime(Number(digits.slice(0, 1)), Number(digits.slice(1)));
    if (read.kind === "ok") return read.value;
  }
  const read = parseBirthTime(text);
  return read.kind === "ok" ? read.value : text;
}
