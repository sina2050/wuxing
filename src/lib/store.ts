import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Person } from "@/lib/bazi/types";
import type { RelationKey } from "@/lib/bazi/relations";

type State = {
  people: Person[];
  compareA: string | null;
  compareB: string | null;
  addPerson: (person: Person) => void;
  updatePerson: (id: string, patch: Partial<Person>) => void;
  removePerson: (id: string) => void;
  setMe: (id: string) => void;
  setCompare: (slot: "a" | "b", id: string | null) => void;
};

function withRelation(p: Person): Person {
  const relation: RelationKey = p.relation ?? (p.isMe ? "self" : "other");
  return { ...p, relation, isMe: relation === "self" || p.isMe };
}

function demoteSelf(p: Person): Person {
  if (!p.isMe && p.relation !== "self") return p;
  return { ...p, isMe: false, relation: p.relation === "self" ? "other" : p.relation };
}

export const usePeople = create<State>()(
  persist(
    (set) => ({
      people: [],
      compareA: null,
      compareB: null,
      addPerson: (person) =>
        set((s) => {
          const next = withRelation(person);
          if (next.relation === "self" || next.isMe) {
            const saved: Person = { ...next, isMe: true, relation: "self" };
            return { people: [...s.people.map(demoteSelf), saved] };
          }
          return { people: [...s.people, next] };
        }),
      updatePerson: (id, patch) =>
        set((s) => {
          const makingSelf = patch.relation === "self" || patch.isMe === true;
          return {
            people: s.people.map((p) => {
              if (p.id !== id) return makingSelf ? demoteSelf(p) : p;
              const merged = withRelation({ ...p, ...patch });
              if (merged.relation === "self") return { ...merged, isMe: true, relation: "self" };
              return { ...merged, isMe: false };
            }),
          };
        }),
      removePerson: (id) =>
        set((s) => ({
          people: s.people.filter((p) => p.id !== id),
          compareA: s.compareA === id ? null : s.compareA,
          compareB: s.compareB === id ? null : s.compareB,
        })),
      setMe: (id) =>
        set((s) => ({
          people: s.people.map((p) => (p.id === id ? { ...p, isMe: true, relation: "self" } : demoteSelf(p))),
        })),
      setCompare: (slot, id) =>
        set(slot === "a" ? { compareA: id } : { compareB: id }),
    }),
    {
      name: "wuxing-people",
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return {
          ...current,
          ...p,
          people: (p.people ?? []).map((person) => withRelation(person as Person)),
        };
      },
    },
  ),
);

export function useMe(): Person | undefined {
  return usePeople((s) => s.people.find((p) => p.isMe || p.relation === "self"));
}

export function usePerson(id: string | undefined): Person | undefined {
  return usePeople((s) => s.people.find((p) => p.id === id));
}
