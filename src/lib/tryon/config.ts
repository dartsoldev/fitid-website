/**
 * Shared (client + server) constants for the public try-on demo.
 * No secrets here: the model server URL and key live in server-only env vars.
 */
export const TRYON_CATEGORIES = [
  { value: "tops", label: "Top", hint: "Shirt, T-shirt, kurta top, jacket" },
  { value: "bottoms", label: "Bottom", hint: "Trousers, jeans, skirt" },
  { value: "one-pieces", label: "Full outfit", hint: "Dress, suit, jumpsuit" },
] as const;

export const TRYON_PHOTO_TYPES = [
  { value: "model", label: "Worn by a person", hint: "The garment photo shows someone (or a mannequin) wearing it" },
  { value: "flat-lay", label: "Garment only", hint: "The garment alone on a plain background" },
] as const;

export type TryOnCategory = (typeof TRYON_CATEGORIES)[number]["value"];
export type TryOnPhotoType = (typeof TRYON_PHOTO_TYPES)[number]["value"];

/** Sent instead of a category or photo type to let the model server work it out from the garment photo. */
export const TRYON_AUTO = "auto";

/** Longest side sent to the model. Larger images are downscaled in the browser first. */
export const TRYON_MAX_SIDE = 1536;

/** Upload cap per image after browser downscaling (kept under common 4.5 MB request limits for both files together). */
export const TRYON_MAX_UPLOAD_BYTES = 2_000_000;

/** Free demo generations per visitor per day (per IP address). */
export const TRYON_FREE_PER_DAY = 3;

export type TryOnStatus = "processing" | "completed" | "failed";

export interface TryOnStatusResponse {
  status: TryOnStatus;
  /** Present when completed: same-origin URL of the generated image. */
  imageUrl?: string;
  /** GPU seconds reported by the model server. */
  seconds?: number;
  /** What the model used for this image (useful when the request said "auto"). */
  category?: TryOnCategory;
  photoType?: TryOnPhotoType;
  /** User-safe message when failed. */
  error?: string;
}
