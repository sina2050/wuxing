import { useLayoutEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeChoice = "system" | "light" | "dark";
export type TextSize = "small" | "normal" | "large" | "xl";

export const TEXT_SCALE: Record<TextSize, string> = {
  small: "0.9",
  normal: "1",
  large: "1.15",
  xl: "1.3",
};

const STORAGE_KEY = "wuxing-prefs";

type State = {
  theme: ThemeChoice;
  textSize: TextSize;
  setTheme: (theme: ThemeChoice) => void;
  setTextSize: (textSize: TextSize) => void;
};

export const usePrefs = create<State>()(
  persist(
    (set) => ({
      theme: "system",
      textSize: "normal",
      setTheme: (theme) => set({ theme }),
      setTextSize: (textSize) => set({ textSize }),
    }),
    { name: STORAGE_KEY },
  ),
);

function readStored(): { theme: ThemeChoice; textSize: TextSize } {
  const fallback = { theme: "system" as const, textSize: "normal" as const };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const state = (JSON.parse(raw) as { state?: Partial<State> }).state ?? {};
    const theme: ThemeChoice =
      state.theme === "light" || state.theme === "dark" || state.theme === "system" ? state.theme : "system";
    const textSize: TextSize =
      state.textSize === "small" || state.textSize === "large" || state.textSize === "xl" || state.textSize === "normal"
        ? state.textSize
        : "normal";
    return { theme, textSize };
  } catch {
    return fallback;
  }
}

export function applyPrefs(theme: ThemeChoice, textSize: TextSize) {
  if (typeof document === "undefined") return;
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = theme === "system" ? (dark ? "dark" : "light") : theme;
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.text = textSize;
  root.style.setProperty("--text-scale", TEXT_SCALE[textSize] ?? "1");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", resolved === "light" ? "#f6f1e6" : "#0f0e0c");
  const ads = (window as Window & { AndroidAds?: { setChrome?: (light: boolean) => void } }).AndroidAds;
  try {
    ads?.setChrome?.(resolved === "light");
  } catch {
    /* the web preview has no native chrome */
  }
}

export const PREFS_BOOT = `(function(){try{if(location.pathname==="/index.html"){location.replace("/");return;}var raw=localStorage.getItem("${STORAGE_KEY}");var state=raw?JSON.parse(raw).state||{}:{};var choice=state.theme||"system";var text=state.textSize||"normal";var dark=window.matchMedia("(prefers-color-scheme: dark)").matches;var theme=choice==="light"||choice==="dark"?choice:(dark?"dark":"light");var scale={small:"0.9",normal:"1",large:"1.15",xl:"1.3"}[text]||"1";var root=document.documentElement;root.dataset.theme=theme;root.dataset.text=text;root.style.setProperty("--text-scale",scale);}catch(e){}})();`;

export function useApplyPrefs() {
  const theme = usePrefs((s) => s.theme);
  const textSize = usePrefs((s) => s.textSize);

  useLayoutEffect(() => {
    applyPrefs(readStored().theme, readStored().textSize);
    const applyState = () => {
      const current = usePrefs.getState();
      applyPrefs(current.theme, current.textSize);
    };
    const unsub = usePrefs.persist.onFinishHydration(applyState);
    if (usePrefs.persist.hasHydrated()) applyState();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => {
      if (usePrefs.getState().theme === "system") applyPrefs("system", usePrefs.getState().textSize);
    };
    mq.addEventListener("change", onSystem);
    return () => {
      unsub();
      mq.removeEventListener("change", onSystem);
    };
  }, []);

  useLayoutEffect(() => {
    if (!usePrefs.persist.hasHydrated()) return;
    applyPrefs(theme, textSize);
  }, [theme, textSize]);
}
