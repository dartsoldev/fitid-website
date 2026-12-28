import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cmToFeetInches,
  estimateBody,
  feetInchesToCm,
  heightInRange,
  kgToLb,
  lbToKg,
  recommendSizes,
  weightInRange,
} from "../src/lib/size/quick-size";

describe("estimateBody", () => {
  it("gives plausible numbers for average adults (same ranges as the backend tests)", () => {
    const woman = estimateBody({ sex: "female", heightCm: 165, weightKg: 60 });
    const man = estimateBody({ sex: "male", heightCm: 178, weightKg: 80 });
    assert.ok(woman.chestCm >= 84 && woman.chestCm <= 92);
    assert.ok(woman.waistCm >= 68 && woman.waistCm <= 76);
    assert.ok(woman.hipsCm >= 94 && woman.hipsCm <= 101);
    assert.ok(man.chestCm >= 98 && man.chestCm <= 106);
    assert.ok(man.waistCm >= 86 && man.waistCm <= 95);
  });

  it("grows with weight", () => {
    const light = estimateBody({ sex: "male", heightCm: 178, weightKg: 65 });
    const heavy = estimateBody({ sex: "male", heightCm: 178, weightKg: 95 });
    assert.ok(heavy.chestCm > light.chestCm && heavy.waistCm > light.waistCm);
  });
});

describe("recommendSizes", () => {
  it("shows dresses only for women", () => {
    const woman = recommendSizes({ sex: "female", heightCm: 165, weightKg: 60, fit: "regular" });
    const man = recommendSizes({ sex: "male", heightCm: 178, weightKg: 80, fit: "regular" });
    assert.deepEqual(woman.map((r) => r.category), ["tops", "bottoms", "dresses"]);
    assert.deepEqual(man.map((r) => r.category), ["tops", "bottoms"]);
  });

  it("never returns a smaller size for a heavier person", () => {
    const order = ["XS", "S", "M", "L", "XL", "XXL"];
    for (const sex of ["female", "male"] as const) {
      for (let heightCm = 145; heightCm <= 205; heightCm += 5) {
        const last: Record<string, number> = {};
        for (let kg = 35; kg <= 200; kg += 1) {
          for (const result of recommendSizes({ sex, heightCm, weightKg: kg, fit: "regular" })) {
            const at = order.indexOf(result.size);
            assert.ok(at >= (last[result.category] ?? 0), `${sex} ${heightCm} cm ${kg} kg gave ${result.size}`);
            last[result.category] = at;
          }
        }
        assert.ok(Object.values(last).every((at) => at === order.length - 1));
      }
    }
  });

  it("uses the fit preference only when between two sizes", () => {
    // Find a weight where the regular answer is between two sizes.
    let found = false;
    for (let kg = 50; kg <= 110 && !found; kg += 0.5) {
      const base = { sex: "male" as const, heightCm: 178, weightKg: kg };
      const regular = recommendSizes({ ...base, fit: "regular" })[0]!;
      if (!regular.between) continue;
      found = true;
      const snug = recommendSizes({ ...base, fit: "snug" })[0]!;
      const relaxed = recommendSizes({ ...base, fit: "relaxed" })[0]!;
      assert.equal(snug.size, regular.between.snugger);
      assert.equal(relaxed.size, regular.between.looser);
      assert.match(relaxed.reason, /^You are between /);
    }
    assert.ok(found);

    const clear = { sex: "male" as const, heightCm: 178, weightKg: 76 };
    const sizes = (["snug", "regular", "relaxed"] as const).map((fit) => recommendSizes({ ...clear, fit })[0]!);
    assert.equal(sizes[0]!.between, null);
    assert.equal(new Set(sizes.map((s) => s.size)).size, 1);
  });

  it("stays on the chart for very small and very large people", () => {
    const small = recommendSizes({ sex: "female", heightCm: 140, weightKg: 35, fit: "snug" });
    const large = recommendSizes({ sex: "male", heightCm: 210, weightKg: 200, fit: "relaxed" });
    assert.ok(small.every((r) => r.size === "XS"));
    assert.ok(large.every((r) => r.size === "XXL" && /may need a bigger one/.test(r.reason)));
  });

  it("uses separate charts for women and men, and agrees with the height and weight article", () => {
    const top = (sex: "female" | "male", feet: number, inches: number, lb: number) =>
      recommendSizes({ sex, heightCm: feetInchesToCm(feet, inches), weightKg: lbToKg(lb), fit: "regular" })[0]!;
    assert.equal(top("female", 5, 4, 140).size, "M");
    assert.equal(top("female", 5, 4, 120).size, "S");
    assert.equal(top("female", 5, 6, 170).size, "L");
    assert.equal(top("female", 5, 2, 200).size, "XXL");
    assert.equal(top("male", 5, 10, 170).size, "M");
    assert.equal(top("male", 6, 0, 200).size, "L");
    assert.deepEqual(top("male", 5, 10, 180).between, { snugger: "M", looser: "L" });
  });

  it("does not tell a larger woman that XL is her size when it is too small", () => {
    const bottoms = recommendSizes({ sex: "female", heightCm: 163, weightKg: 100, fit: "regular" })[1]!;
    assert.equal(bottoms.size, "XXL");
  });

  it("uses plain words only", () => {
    for (const sex of ["female", "male"] as const) {
      for (let kg = 40; kg <= 140; kg += 4) {
        for (const result of recommendSizes({ sex, heightCm: 170, weightKg: kg, fit: "regular" })) {
          assert.doesNotMatch(result.reason, /bra|band|cup|bust|bmi/i);
          assert.match(result.sizeLabel, /^(Extra small|Small|Medium|Large|Extra large|Double extra large)$/);
        }
      }
    }
  });
});

describe("units", () => {
  it("converts both ways", () => {
    assert.equal(feetInchesToCm(5, 10), 177.8);
    assert.deepEqual(cmToFeetInches(177.8), { feet: 5, inches: 10 });
    assert.deepEqual(cmToFeetInches(182.5), { feet: 6, inches: 0 });
    assert.equal(lbToKg(176), 79.8);
    assert.equal(kgToLb(79.8), 176);
  });

  it("checks ranges", () => {
    assert.ok(heightInRange(170) && !heightInRange(120) && !heightInRange(Number.NaN));
    assert.ok(weightInRange(70) && !weightInRange(20) && !weightInRange(250));
  });
});
