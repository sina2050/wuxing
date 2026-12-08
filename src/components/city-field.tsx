import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { searchCities, type City } from "@/lib/bazi/cities";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  value: City | null;
  onChange: (city: City | null) => void;
};

export function CityField({ value, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => searchCities(query, 8), [query]);

  return (
    <div className="relative">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
        <Input
          value={open ? query : value ? `${value.name}, ${value.country}` : query}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            setOpen(true);
            const same =
              value && next.trim().toLowerCase() === value.name.trim().toLowerCase();
            if (!same) onChange(null);
          }}
          onFocus={(e) => {
            const input = e.currentTarget;
            setQuery(value?.name ?? "");
            setOpen(true);
            requestAnimationFrame(() => {
              if (input.isConnected) input.select();
            });
          }}
          onBlur={() => {
            window.setTimeout(() => setOpen(false), 120);
          }}
          placeholder="Type, then pick a city"
          name="chart-city"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-form-type="other"
          className="pl-10"
          aria-label="City of birth"
          aria-expanded={open}
          role="combobox"
        />
      </div>
      {open && (
        <ul className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg bg-bg-elevated p-1 shadow-[var(--shadow-border)]">
          {results.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted">No cities match.</li>
          )}
          {results.map((city) => (
            <li key={city.id}>
              <button
                type="button"
                className={cn(
                  "flex min-h-12 w-full items-center justify-between rounded-md px-3 text-left text-sm hover:bg-surface-2",
                  value?.id === city.id && "bg-surface-2",
                )}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(city);
                  setQuery("");
                  setOpen(false);
                }}
              >
                <span className="text-fg">{city.name}</span>
                <span className="text-xs text-muted">{city.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!value && query.trim().length > 0 && (
        <p className="mt-1 text-xs text-fire">
          Pick a city from the list. Typing alone does not set longitude or the time zone.
        </p>
      )}
    </div>
  );
}
