import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dresses, garments, goesWith } from "../src/constants/garments";

describe("home page garments", () => {
  it("every garment has its picture and a unique slug", () => {
    assert.equal(new Set(garments.map((g) => g.slug)).size, garments.length);
    for (const g of garments) assert.ok(existsSync(`public${g.image}`), g.image);
  });

  it("has clothes for men and for women", () => {
    assert.ok(garments.some((g) => g.for === "men"));
    assert.ok(garments.some((g) => g.for === "women"));
  });

  it("pairs a top with bottoms for the same wearer, and a dress with nothing", () => {
    const top = garments.find((g) => g.for === "men" && g.kind === "tops")!;
    const pairs = goesWith(top);
    assert.ok(pairs.length > 0);
    assert.ok(pairs.every((p) => p.kind === "bottoms" && p.for === "men"));
    assert.deepEqual(goesWith(garments.find((g) => g.kind === "one-pieces")!), []);
  });
});

describe("dress try-on page", () => {
  it("offers only dresses", () => {
    assert.ok(dresses.length >= 4);
    assert.ok(dresses.every((g) => g.kind === "one-pieces" && g.name.endsWith("Dress")));
  });
});
