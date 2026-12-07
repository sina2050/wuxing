/**
 * AdMob placements. No ad SDK is loaded.
 *
 * Banner: one fixed slot in the dock, directly above the tab bar.
 * It is part of the dock, so page padding keeps it off cards and forms.
 *
 * Interstitial: eligible at most once, and only when the visitor moves
 * between primary sections (Today, Theory, People, Poems, Feng Shui, Body).
 * Not on back within a section, not over a form, not over Today.
 * `noteSectionChange` records that moment and returns whether a future
 * interstitial would be allowed. It does not show anything.
 */

const SECTIONS = ["home", "theory", "people", "poems", "fengshui", "body"] as const;
export type AdSection = (typeof SECTIONS)[number];

let lastSection: AdSection | null = null;

export function noteSectionChange(section: AdSection | null): boolean {
  if (!section) return false;
  if (lastSection === null) {
    lastSection = section;
    return false;
  }
  if (lastSection === section) return false;
  lastSection = section;
  return true;
}
