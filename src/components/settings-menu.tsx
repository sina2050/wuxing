import { useEffect, useId, useRef } from "react";
import { Settings } from "lucide-react";
import { usePrefs, type TextSize, type ThemeChoice } from "@/lib/prefs";
import { cn } from "@/lib/utils";

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

const SIZES: { id: TextSize; label: string }[] = [
  { id: "small", label: "Small" },
  { id: "normal", label: "Normal" },
  { id: "large", label: "Large" },
  { id: "xl", label: "Extra large" },
];

export function SettingsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Settings"
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
    >
      <Settings className="size-5" strokeWidth={1.7} />
    </button>
  );
}

export function SettingsMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const theme = usePrefs((s) => s.theme);
  const textSize = usePrefs((s) => s.textSize);
  const setTheme = usePrefs((s) => s.setTheme);
  const setTextSize = usePrefs((s) => s.setTextSize);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
      <button type="button" className="absolute inset-0 bg-fg/40" aria-label="Close settings" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative m-3 flex max-h-[min(36rem,calc(100dvh-1.5rem))] w-full max-w-md flex-col gap-5 overflow-y-auto rounded-xl bg-surface p-4 text-fg shadow-[var(--shadow-paper)]"
      >
        <div className="flex items-center gap-2">
          <h2 id={titleId} className="font-serif text-2xl tracking-tight">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex min-h-12 items-center rounded-md px-2 text-sm text-muted hover:text-fg"
          >
            Done
          </button>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">Appearance</legend>
          <p className="text-xs leading-relaxed text-subtle">System follows this phone. Your choice is remembered here.</p>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={theme === item.id}
                onClick={() => setTheme(item.id)}
                className={cn(
                  "min-h-12 rounded-md px-2 text-sm",
                  theme === item.id
                    ? "bg-accent font-medium text-accent-fg"
                    : "bg-surface-2 text-muted shadow-[var(--shadow-border)]",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">Text size</legend>
          <p className="text-xs leading-relaxed text-subtle">
            Applies across the app, on top of the text size set on this phone.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SIZES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={textSize === item.id}
                onClick={() => setTextSize(item.id)}
                className={cn(
                  "min-h-12 rounded-md px-2 text-sm",
                  textSize === item.id
                    ? "bg-accent font-medium text-accent-fg"
                    : "bg-surface-2 text-muted shadow-[var(--shadow-border)]",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
