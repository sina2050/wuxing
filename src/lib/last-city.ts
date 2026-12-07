import { CITIES, type City } from "@/lib/bazi/cities";

const KEY = "wuxing-last-city";

export function readLastCity(): City | null {
  if (typeof window === "undefined") return null;
  try {
    const id = window.localStorage.getItem(KEY);
    if (!id) return null;
    return CITIES.find((c) => c.id === id) ?? null;
  } catch {
    return null;
  }
}

export function rememberCity(city: City) {
  if (typeof window === "undefined") return;
  if (!city.id || city.id === "custom") return;
  try {
    window.localStorage.setItem(KEY, city.id);
  } catch {
    /* storage unavailable */
  }
}
