import { create } from "zustand";
import { persist } from "zustand/middleware";
import { POEMS } from "@/lib/poems";

type State = {
  ids: string[];
  markRead: (id: string) => void;
};

/** Read poems on this device. The total is always the book length (150), never a stale cap. */
export const usePoemProgress = create<State>()(
  persist(
    (set) => ({
      ids: [],
      markRead: (id) =>
        set((s) => {
          if (!POEMS.some((p) => p.id === id)) return s;
          if (s.ids.includes(id)) return s;
          return { ids: [...s.ids, id] };
        }),
    }),
    {
      name: "wuxing-poems-read",
      merge: (persisted, current) => {
        const raw = (persisted ?? {}) as { ids?: unknown };
        const known = new Set(POEMS.map((p) => p.id));
        const ids = Array.isArray(raw.ids)
          ? raw.ids.filter((id): id is string => typeof id === "string" && known.has(id))
          : [];
        return { ...current, ids };
      },
    },
  ),
);

export function poemsReadCount(ids: string[]): number {
  const known = new Set(POEMS.map((p) => p.id));
  return ids.filter((id) => known.has(id)).length;
}
