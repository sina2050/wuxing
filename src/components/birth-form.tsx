import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import { Calendar as DateCalendar } from "@/components/ui/calendar";
import { CityField } from "@/components/city-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  finishBirthTime,
  formatBirthDate,
  formatBirthTime,
  isoToDots,
  longDate,
  parseBirthDate,
  parseBirthTime,
} from "@/lib/birth-entry";
import { CITIES, type City } from "@/lib/bazi/cities";
import { readLastCity, rememberCity } from "@/lib/last-city";
import type { Gender } from "@/lib/bazi/chart";
import { RELATIONS, type RelationKey } from "@/lib/bazi/relations";
import type { Person } from "@/lib/bazi/types";
import { usePeople } from "@/lib/store";
import { cn } from "@/lib/utils";

type Props = {
  person?: Person;
  asMe?: boolean;
  defaultRelation?: RelationKey;
  submitLabel?: string;
  /** Hide the relation picker and always save as self. */
  forceSelf?: boolean;
  /** Where to go after a successful save. Default: self → Feng Shui, else People. */
  afterSave?: "fengshui" | "people" | "chart" | "health";
};

function cityFromPerson(person?: Person): City | null {
  if (!person) return null;
  const hit = CITIES.find(
    (c) =>
      person.birth.placeName.startsWith(c.name) &&
      Math.abs(c.lon - person.birth.longitude) < 0.2,
  );
  if (hit) return hit;
  return {
    id: "custom",
    name: person.birth.placeName,
    country: "Custom",
    lat: 0,
    lon: person.birth.longitude,
    tz: person.birth.timeZone,
  };
}

export function BirthForm({
  person,
  asMe,
  defaultRelation,
  submitLabel,
  forceSelf,
  afterSave,
}: Props) {
  const navigate = useNavigate();
  const addPerson = usePeople((s) => s.addPerson);
  const updatePerson = usePeople((s) => s.updatePerson);

  const [name, setName] = useState(person?.name ?? "");
  const [dateField, setDateField] = useState(isoToDots(person?.birth.date ?? ""));
  const [time, setTime] = useState(person?.birth.time ?? "12:00");
  const [unknown, setUnknown] = useState(person?.birth.timeUnknown ?? false);
  const [gender, setGender] = useState<Gender>(person?.birth.gender ?? "male");
  const [relation, setRelation] = useState<RelationKey>(
    forceSelf || asMe ? "self" : (person?.relation ?? defaultRelation ?? "other"),
  );
  const [picked, setPicked] = useState<City | null>(() => cityFromPerson(person));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (person) return;
    const last = readLastCity();
    if (last) setPicked(last);
  }, [person]);

  const parsedDate = parseBirthDate(dateField);
  const parsedTime = parseBirthTime(time);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const dateBlockRef = useRef<HTMLDivElement>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const selectedDate = parsedDate.kind === "ok" ? localDateFromIso(parsedDate.iso) : undefined;
  const [calendarMonth, setCalendarMonth] = useState<Date>(
    () => selectedDate ?? new Date(1990, 0, 1),
  );

  useEffect(() => {
    const read = parseBirthDate(dateField);
    if (read.kind === "ok") setCalendarMonth(localDateFromIso(read.iso));
  }, [dateField]);

  useEffect(() => {
    if (!calendarOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setCalendarOpen(false);
      dateInputRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (dateBlockRef.current?.contains(target)) return;
      setCalendarOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [calendarOpen]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give this chart a name.");
      return;
    }
    if (parsedDate.kind === "empty") {
      setError("Birth date is required, as day.month.year.");
      return;
    }
    if (parsedDate.kind === "partial") {
      setError("Finish the birth date — day, month, and a four-digit year.");
      return;
    }
    if (parsedDate.kind === "invalid") {
      setError(parsedDate.message);
      return;
    }
    if (!unknown) {
      if (parsedTime.kind === "empty" || parsedTime.kind === "partial") {
        setError("Finish the birth time as hours and minutes, or mark it unknown.");
        return;
      }
      if (parsedTime.kind === "invalid") {
        setError(parsedTime.message);
        return;
      }
    }
    if (!picked) {
      setError("Choose a city so true solar time can be computed.");
      return;
    }
    setError(null);
    rememberCity(picked);
    const isSelf = forceSelf || relation === "self";
    const birth = {
      date: parsedDate.iso,
      time: unknown ? null : parsedTime.kind === "ok" ? parsedTime.value : null,
      timeUnknown: unknown,
      longitude: picked.lon,
      timeZone: picked.tz,
      timeMode: "civil" as const,
      gender,
      placeName: picked.country === "Custom" ? picked.name : `${picked.name}, ${picked.country}`,
    };
    const goAfter = (id: string) => {
      const dest = afterSave ?? (isSelf ? "fengshui" : "people");
      if (dest === "fengshui") void navigate({ to: "/fengshui" });
      else if (dest === "health") void navigate({ to: "/health" });
      else if (dest === "chart") void navigate({ to: "/chart/$personId", params: { personId: id } });
      else void navigate({ to: "/people", search: { saved: id } });
    };
    if (person) {
      updatePerson(person.id, { name: name.trim(), birth, relation: isSelf ? "self" : relation, isMe: isSelf });
      goAfter(person.id);
      return;
    }
    const id = crypto.randomUUID();
    addPerson({
      id,
      name: name.trim(),
      birth,
      relation: isSelf ? "self" : relation,
      isMe: isSelf,
      createdAt: Date.now(),
    });
    goAfter(id);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {!forceSelf && (
      <div className="flex flex-col gap-1.5">
        <Label>This person is</Label>
        <div className="flex flex-wrap gap-1.5">
          {RELATIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRelation(r.key)}
              className={cn(
                "min-h-12 rounded-md px-3 text-sm",
                relation === r.key
                  ? "bg-accent font-medium text-accent-fg"
                  : "bg-surface-2 text-muted shadow-[var(--shadow-border)]",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-subtle">
          {RELATIONS.find((r) => r.key === relation)?.hint}
        </p>
      </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="person-name">Name</Label>
        <Input
          id="person-name"
          name={relation === "self" ? "name" : "chart-name"}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={relation === "self" ? "Your name" : "Their name"}
          autoComplete={relation === "self" ? "name" : "off"}
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-form-type="other"
        />
      </div>

      <div className="birth-when grid grid-cols-2 gap-3">
        <div className={cn("flex flex-col gap-1.5", calendarOpen && "col-span-2")} ref={dateBlockRef}>
          <Label htmlFor="birth-date">Birth date</Label>
          <div className="relative">
            <Input
              ref={dateInputRef}
              id="birth-date"
              name="chart-date"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              data-lpignore="true"
              data-form-type="other"
              placeholder="DD.MM.YYYY"
              value={dateField}
              aria-invalid={parsedDate.kind === "invalid"}
              className="pr-12"
              onChange={(e) => {
                const next = e.target.value;
                setDateField(formatBirthDate(next, next.length < dateField.length));
                setError(null);
              }}
              onBlur={() => {
                if (parsedDate.kind === "ok") setDateField(isoToDots(parsedDate.iso));
              }}
            />
            <button
              type="button"
              aria-label="Open calendar"
              aria-expanded={calendarOpen}
              aria-controls="birth-calendar"
              className="absolute top-0 right-0 inline-flex size-12 items-center justify-center text-muted hover:text-fg"
              onClick={() => setCalendarOpen((open) => !open)}
            >
              <Calendar className="size-5" strokeWidth={1.7} />
            </button>
          </div>
          {calendarOpen && (
            <div
              id="birth-calendar"
              className="overflow-x-auto rounded-lg bg-surface p-2 shadow-[var(--shadow-border)]"
            >
              <DateCalendar
                selected={selectedDate}
                month={calendarMonth}
                onMonthChange={setCalendarMonth}
                onSelect={(day) => {
                  if (!day) return;
                  const year = day.getFullYear();
                  const month = String(day.getMonth() + 1).padStart(2, "0");
                  const date = String(day.getDate()).padStart(2, "0");
                  setDateField(isoToDots(`${year}-${month}-${date}`));
                  setError(null);
                  setCalendarOpen(false);
                  dateInputRef.current?.focus();
                }}
              />
            </div>
          )}
          {parsedDate.kind === "ok" ? (
            <p className="text-xs leading-relaxed text-subtle">{longDate(parsedDate.iso)}</p>
          ) : parsedDate.kind === "invalid" ? (
            <p className="text-xs leading-relaxed text-fire">{parsedDate.message}</p>
          ) : (
            <p className="text-xs leading-relaxed text-subtle">Digits are enough. 28021981 becomes 28.02.1981.</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="birth-time">Birth time</Label>
          <Input
            id="birth-time"
            name="chart-time"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            data-lpignore="true"
            data-form-type="other"
            placeholder="14:30"
            value={time}
            disabled={unknown}
            aria-invalid={!unknown && parsedTime.kind === "invalid"}
            onChange={(e) => {
              const next = e.target.value;
              setTime(formatBirthTime(next, next.length < time.length));
              setError(null);
            }}
            onBlur={() => {
              if (!unknown) setTime(finishBirthTime(time));
            }}
          />
          {unknown ? null : parsedTime.kind === "invalid" ? (
            <p className="text-xs leading-relaxed text-fire">{parsedTime.message}</p>
          ) : parsedTime.kind === "ok" ? null : (
            <p className="text-xs leading-relaxed text-subtle">Digits are enough. 1430 becomes 14:30.</p>
          )}
        </div>
      </div>

      <label className="flex min-h-12 items-center gap-3 text-sm text-muted">
        <input
          type="checkbox"
          checked={unknown}
          onChange={(e) => setUnknown(e.target.checked)}
          className="size-4 accent-accent"
        />
        Time unknown — hour pillar omitted
      </label>

      <div className="flex flex-col gap-1.5">
        <Label>City of birth</Label>
        <CityField value={picked} onChange={setPicked} />
        {picked ? (
          <p className="mt-0.5 text-xs text-subtle">
            {Math.abs(picked.lon).toFixed(2)}° {picked.lon >= 0 ? "E" : "W"} ·{" "}
            {picked.tz.replace(/_/g, " ")}
          </p>
        ) : (
          <p className="mt-0.5 text-xs leading-relaxed text-subtle">
            Choose a city from the list. Nothing is filled in until you pick one, or until you have chosen a city before on this device.
          </p>
        )}
      </div>

      <div className="fold-next flex flex-col gap-1.5">
        <Label>Sex (for luck cycles and Ming Gua)</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["male", "female"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={
                gender === g
                  ? "h-12 rounded-md bg-accent text-sm font-medium text-accent-fg"
                  : "h-12 rounded-md bg-surface-2 text-sm text-muted shadow-[var(--shadow-border)]"
              }
            >
              {g === "male" ? "Male" : "Female"}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-fire">{error}</p>}

      <Button type="submit" size="lg" className="mt-1 w-full">
        {submitLabel ?? (person ? "Save changes" : "Save chart")}
      </Button>
      <p className="text-center text-xs leading-relaxed text-subtle">
        Saved on this device only. Tropical solar calendar (Li Chun), not the lunar New
        Year. Clock time is converted to true local solar time.
      </p>
    </form>
  );
}

function localDateFromIso(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}


