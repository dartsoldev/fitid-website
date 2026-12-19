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

/**
 * Longest side sent to the model. The model itself shrinks every image to 864 pixels, so sending
 * more only makes shoppers on a slow connection wait longer. Larger images are downscaled first.
 */
export const TRYON_MAX_SIDE = 864;

/** Upload cap per image after browser downscaling (kept under common 4.5 MB request limits for both files together). */
export const TRYON_MAX_UPLOAD_BYTES = 2_000_000;

/** Free try-ons on this website without an account, per device. After that: sign in. */
export const TRYON_FREE_GUEST = 2;

/** Free try-ons a day for each shopper of a store that uses its store key. Their shoppers never have to sign in. */
export const TRYON_STORE_PER_DAY = 3;

/**
 * Quality passes the model makes per image (server allows 8 to 50, its own default is 30).
 * Measured 15 Dec 2026 on a T-shirt, a dress and jeans: 10 takes about 12 s in total, 20 about
 * 20 s. Faces, logos and shape match; 10 only loses a little fine stitching and fabric texture.
 * 19 Dec 2026, 12 photo and garment pairs side by side: 8 looks the same as 10 and saves 2 s.
 * The AI server must allow the number before the website asks for it.
 */
export const TRYON_STEPS = 8;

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
