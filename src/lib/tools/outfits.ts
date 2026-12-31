import { garments, type Garment, type GarmentFor } from "@/constants/garments";

/**
 * Outfit creator rules, shared by the tool and its tests (no browser or server imports).
 * An outfit is one top and one bottom for the same wearer, from our sample garments.
 */
export interface OutfitPieces {
  tops: Garment[];
  bottoms: Garment[];
}

export function outfitPieces(who: GarmentFor): OutfitPieces {
  const mine = garments.filter((garment) => garment.for === who);
  return { tops: mine.filter((garment) => garment.kind === "tops"), bottoms: mine.filter((garment) => garment.kind === "bottoms") };
}

/** How many different outfits can be made for this wearer. */
export function countOutfits(who: GarmentFor): number {
  const { tops, bottoms } = outfitPieces(who);
  return tops.length * bottoms.length;
}

/**
 * A random outfit that is not the one on screen, so "Shuffle" always changes something.
 * `random` returns a number from 0 (inclusive) to 1 (exclusive), like Math.random.
 */
export function shuffleOutfit(who: GarmentFor, current: { top: string; bottom: string }, random: () => number = Math.random): { top: string; bottom: string } {
  const { tops, bottoms } = outfitPieces(who);
  const all = tops.flatMap((top) => bottoms.map((bottom) => ({ top: top.slug, bottom: bottom.slug })));
  const others = all.filter((outfit) => outfit.top !== current.top || outfit.bottom !== current.bottom);
  const pool = others.length ? others : all;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]!;
}
