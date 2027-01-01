import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kidsRows, kidsSize, sizeNames, sizesForAge, sizesForHeight } from "../src/lib/size/kids";

const byHeight = (inches: number) => sizeNames(sizesForHeight(inches));
const byAge = (months: number) => sizeNames(sizesForAge(months));

describe("kids size calculator", () => {
  it("matches the Nike charts", () => {
    assert.equal(byHeight(21), "0-3M");
    assert.equal(byHeight(30), "12M");
    assert.equal(byHeight(37), "3T");
    assert.equal(byHeight(42), "5");
    assert.equal(byHeight(47), "6X/7");
    assert.equal(byHeight(49), "XS (6 - 7)");
    assert.equal(byHeight(52), "S (8 - 9)");
    assert.equal(byHeight(56), "M (10 - 12)");
    assert.equal(byHeight(66.9), "XL (18 - 20)");
  });

  it("gives both sizes where a baby or toddler size overlaps the next chart", () => {
    assert.equal(byHeight(35), "24M or 2T");
    assert.equal(byHeight(40), "4T or 4");
    assert.equal(byAge(30), "24M or 2T");
    assert.equal(byAge(36), "3T or 4");
    assert.equal(byAge(48), "4T or 5");
  });

  it("maps whole years the way parents ask", () => {
    assert.equal(byAge(7 * 12), "XS (6 - 7)");
    assert.equal(byAge(9 * 12), "S (8 - 9)");
    assert.equal(byAge(10 * 12), "M (10 - 12)");
    assert.equal(byAge(14 * 12), "XL (18 - 20)");
    assert.equal(byAge(2), "0-3M");
  });

  it("has no gaps in height within each chart, and every height from 20 to 67 has a size", () => {
    for (const group of ["baby", "toddler", "little", "big"] as const) {
      const rows = kidsRows.filter((row) => row.group === group);
      for (let i = 1; i < rows.length; i++) assert.equal(rows[i]!.heightMin, rows[i - 1]!.heightMax, `${group} ${i}`);
    }
    for (let h = 20; h < 67; h += 0.25) assert.ok(sizesForHeight(h).length >= 1, `height ${h}`);
  });

  it("lets height decide, and says when the child is tall or short for the age", () => {
    const tall = kidsSize({ heightInches: 52, ageMonths: 6 * 12 });
    assert.ok(tall.ok && tall.by === "height" && sizeNames(tall.sizes) === "S (8 - 9)" && tall.tallForAge && !tall.shortForAge);
    const short = kidsSize({ heightInches: 44, ageMonths: 8 * 12 });
    assert.ok(short.ok && sizeNames(short.sizes) === "6" && short.shortForAge && !short.tallForAge);
    const usual = kidsSize({ heightInches: 49, ageMonths: 7 * 12 });
    assert.ok(usual.ok && !usual.tallForAge && !usual.shortForAge);
  });

  it("works from age alone, and says when it cannot answer", () => {
    const age = kidsSize({ ageMonths: 5 * 12 });
    assert.ok(age.ok && age.by === "age" && sizeNames(age.sizes) === "6");
    assert.deepEqual(kidsSize({}), { ok: false, reason: "empty" });
    assert.deepEqual(kidsSize({ heightInches: 15 }), { ok: false, reason: "too_small" });
    assert.deepEqual(kidsSize({ heightInches: 67 }), { ok: false, reason: "too_tall" });
    assert.deepEqual(kidsSize({ ageMonths: 15 * 12 }), { ok: false, reason: "too_old" });
  });
});
