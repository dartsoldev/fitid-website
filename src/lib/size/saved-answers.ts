/**
 * The size quiz answers, kept in the visitor's own browser (localStorage).
 * Shared by the quiz and by anything that shows the size next to a try-on.
 */
import { heightInRange, weightInRange, type FitPreference, type Sex, type Units } from "./quick-size";

const STORAGE_KEY = "tryonclick.size";
/** Fired on `window` whenever the saved answers change in this tab. */
export const SIZE_ANSWERS_EVENT = "tryonclick:size";

export interface SavedAnswers {
  sex: Sex;
  heightCm: number;
  weightKg: number;
  fit: FitPreference;
  units: Units;
}

const FITS: readonly string[] = ["snug", "regular", "relaxed"];

export function readSavedAnswers(): SavedAnswers | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<SavedAnswers> | null;
    if (!value) return null;
    const ok =
      (value.sex === "female" || value.sex === "male") &&
      typeof value.heightCm === "number" &&
      heightInRange(value.heightCm) &&
      typeof value.weightKg === "number" &&
      weightInRange(value.weightKg) &&
      typeof value.fit === "string" &&
      FITS.includes(value.fit) &&
      (value.units === "metric" || value.units === "imperial");
    return ok ? (value as SavedAnswers) : null;
  } catch {
    return null;
  }
}

export function writeSavedAnswers(value: SavedAnswers | null): void {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: answers simply are not remembered */
  }
  try {
    window.dispatchEvent(new Event(SIZE_ANSWERS_EVENT));
  } catch {
    /* no window (never on the client) */
  }
}
