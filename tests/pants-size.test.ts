import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  heightText,
  menInseamForHeight,
  menInseamRows,
  menPantsForWaist,
  menPantsRows,
  womenLengthForHeight,
  womenPantsFor,
  womenPantsRows,
  womenPlusPantsRows,
} from "../src/lib/size/pants";

const men = (waist: number) => {
  const out = menPantsForWaist(waist);
  return out && out.ok ? out.row.size : out;
};
const women = (waist: number, hips?: number) => {
  const out = womenPantsFor(waist, hips);
  return out && out.ok ? `${out.row.letter} ${out.start}` : out;
};

describe("pants size calculator", () => {
  it("matches the Levi's men's chart and gives the larger size between two", () => {
    assert.equal(men(29), 28);
    assert.equal(men(33), 32);
    assert.equal(men(33.2), 33);
    assert.equal(men(36), 35);
    assert.equal(men(38), 38);
    assert.equal(men(43.5), 42);
    for (let i = 1; i < menPantsRows.length; i++) assert.ok(menPantsRows[i]!.waist[0] > menPantsRows[i - 1]!.waist[1]);
  });

  it("names the next even size and the letter size for men", () => {
    const odd = menPantsForWaist(36);
    assert.ok(odd && odd.ok && odd.even === 36 && odd.letter === "L");
    const even = menPantsForWaist(35);
    assert.ok(even && even.ok && even.row.size === 34 && even.even === null && even.letter === "L");
  });

  it("says when a men's waist is outside the chart or not a number", () => {
    assert.deepEqual(menPantsForWaist(27), { ok: false, reason: "too_small" });
    assert.deepEqual(menPantsForWaist(44), { ok: false, reason: "too_big" });
    assert.equal(menPantsForWaist(0), null);
    assert.equal(menPantsForWaist(Number.NaN), null);
  });

  it("gives the men's inseam for a height, and both lengths where two meet", () => {
    assert.deepEqual(menInseamForHeight(67), { ok: true, inseam: 30, also: null });
    assert.deepEqual(menInseamForHeight(68), { ok: true, inseam: 32, also: 30 });
    assert.deepEqual(menInseamForHeight(70), { ok: true, inseam: 32, also: null });
    assert.deepEqual(menInseamForHeight(72), { ok: true, inseam: 34, also: 32 });
    assert.deepEqual(menInseamForHeight(77), { ok: true, inseam: 36, also: null });
    assert.deepEqual(menInseamForHeight(80), { ok: true, inseam: 38, also: null });
    assert.deepEqual(menInseamForHeight(65), { ok: false, reason: "too_short" });
    assert.deepEqual(menInseamForHeight(81), { ok: false, reason: "too_tall" });
    for (let i = 1; i < menInseamRows.length; i++) assert.equal(menInseamRows[i]!.height[0], menInseamRows[i - 1]!.height[1]);
  });

  it("matches Nike's women's chart and picks the number by the half of the range", () => {
    assert.equal(women(30), "M 8");
    assert.equal(women(31), "M 10");
    assert.equal(women(27), "S 4");
    assert.equal(women(22), "XXS 0");
    assert.equal(women(36), "XL 16");
    assert.equal(women(45), "2X 24W");
    assert.deepEqual(womenPantsFor(20), { ok: false, reason: "too_small" });
    assert.deepEqual(womenPantsFor(55), { ok: false, reason: "too_big" });
    assert.equal(womenPantsFor(0), null);
  });

  it("follows the hips when they point to a different size", () => {
    const out = womenPantsFor(30, 42);
    assert.ok(out && out.ok && out.row.letter === "L" && out.byHips && out.start === "12");
    const same = womenPantsFor(30, 39);
    assert.ok(same && same.ok && same.row.letter === "M" && !same.byHips);
    // Hips off the chart fall back to the waist.
    assert.equal(women(30, 70), "M 8");
  });

  it("also names the plus size when the waist is on both charts", () => {
    const out = womenPantsFor(40);
    assert.ok(out && out.ok && out.row.letter === "XXL" && out.plus?.letter === "0X");
    const small = womenPantsFor(30);
    assert.ok(small && small.ok && small.plus === null);
  });

  it("prints UK and EU as Nike's chart does", () => {
    const row = (letter: string) => [...womenPantsRows, ...womenPlusPantsRows].find((r) => r.letter === letter)!;
    assert.deepEqual(row("XXS").uk, ["2"]);
    assert.deepEqual(row("XXS").eu, ["30"]);
    assert.deepEqual(row("M").uk, ["12", "14"]);
    assert.deepEqual(row("M").eu, ["40", "42"]);
    assert.deepEqual(row("1X").us, ["20W", "22W"]);
    assert.deepEqual(row("1X").uk, ["26", "28"]);
  });

  it("gives the women's length for a height", () => {
    assert.equal(womenLengthForHeight(64), "Short");
    assert.equal(womenLengthForHeight(65), "Regular");
    assert.equal(womenLengthForHeight(67), "Regular");
    assert.equal(womenLengthForHeight(68), "Tall");
    assert.equal(womenLengthForHeight(30), null);
  });

  it("writes heights in feet and inches", () => {
    assert.equal(heightText(67), "5 ft 7 in");
    assert.equal(heightText(72), "6 ft");
  });
});
