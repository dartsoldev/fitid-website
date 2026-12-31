import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countOutfits, outfitPieces, shuffleOutfit } from "../src/lib/tools/outfits";

describe("outfit creator", () => {
  it("offers only tops and bottoms for the chosen wearer", () => {
    for (const who of ["women", "men"] as const) {
      const { tops, bottoms } = outfitPieces(who);
      assert.ok(tops.length >= 2 && bottoms.length >= 2, who);
      assert.ok(tops.every((piece) => piece.for === who && piece.kind === "tops"));
      assert.ok(bottoms.every((piece) => piece.for === who && piece.kind === "bottoms"));
      assert.equal(countOutfits(who), tops.length * bottoms.length);
    }
  });

  it("shuffle always shows a different, valid outfit", () => {
    for (const who of ["women", "men"] as const) {
      const { tops, bottoms } = outfitPieces(who);
      let current = { top: tops[0]!.slug, bottom: bottoms[0]!.slug };
      for (const roll of [0, 0.01, 0.37, 0.5, 0.82, 0.999999]) {
        const next = shuffleOutfit(who, current, () => roll);
        assert.ok(next.top !== current.top || next.bottom !== current.bottom, `roll ${roll}`);
        assert.ok(tops.some((piece) => piece.slug === next.top) && bottoms.some((piece) => piece.slug === next.bottom));
        current = next;
      }
    }
  });
});
