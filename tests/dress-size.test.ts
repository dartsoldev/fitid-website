import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dressRows, dressSize, dressSizeFromHeightWeight, letterFor, rangeText, sizeIndexFor } from "../src/lib/size/dress";

const size = (m: Parameters<typeof dressSize>[0], style: Parameters<typeof dressSize>[1] = "fitted") => {
  const out = dressSize(m, style);
  return out.ok ? out.result : null;
};

describe("dress size calculator", () => {
  it("matches the Nike numeric chart", () => {
    assert.deepEqual(dressRows.find((r) => r.us === "8"), { us: "8", uk: "12", eu: "40", bust: 35.5, waist: 29, hips: 38.5 });
    assert.equal(dressRows[0]!.us, "0");
    assert.equal(dressRows.at(-1)!.us, "22");
    for (const area of ["bust", "waist", "hips"] as const) for (let i = 1; i < dressRows.length; i++) assert.ok(dressRows[i]![area] > dressRows[i - 1]![area], `${area} ${i}`);
  });

  it("gives the size whose range holds a measurement", () => {
    assert.equal(dressRows[sizeIndexFor("bust", 35.5)!]!.us, "8");
    assert.equal(dressRows[sizeIndexFor("bust", 36.9)!]!.us, "8");
    assert.equal(dressRows[sizeIndexFor("bust", 37)!]!.us, "10");
    assert.equal(dressRows[sizeIndexFor("bust", 35.4)!]!.us, "6");
    assert.equal(dressRows[sizeIndexFor("waist", 20)!]!.us, "0");
    assert.equal(dressRows[sizeIndexFor("hips", 53)!]!.us, "22");
    assert.equal(sizeIndexFor("hips", 53.5), null);
    assert.equal(sizeIndexFor("hips", 60), null);
    assert.equal(rangeText("bust", 4), "35.5 to 37");
    assert.equal(rangeText("waist", 11), "42 to 44");
    assert.equal(sizeIndexFor("bust", Number.NaN), null);
    assert.equal(sizeIndexFor("bust", 0), null);
  });

  it("picks one size when all three agree", () => {
    assert.equal(size({ bust: 36, waist: 29, hips: 39 })!.size.us, "8");
    const r = size({ bust: 35.5, waist: 29, hips: 38.5 })!;
    assert.equal(r.size.us, "8");
    assert.equal(r.mixed, false);
    assert.deepEqual([r.byArea.bust?.us, r.byArea.waist?.us, r.byArea.hips?.us], ["8", "8", "8"]);
  });

  it("lets the cut decide which measurement matters", () => {
    const pear = { bust: 34, waist: 27.5, hips: 42 };
    assert.equal(size(pear, "fitted")!.size.us, "12");
    assert.equal(size(pear, "fitted")!.decidedBy, "hips");
    assert.equal(size(pear, "fitted")!.mixed, true);
    assert.equal(size(pear, "aline")!.size.us, "6");
    assert.equal(size(pear, "loose")!.size.us, "6");
    assert.equal(size({ bust: 38, waist: 28, hips: 37 }, "aline")!.decidedBy, "bust");
    assert.equal(size({ bust: 38, waist: 28, hips: 37 }, "aline")!.size.us, "10");
  });

  it("works with one or two measurements, and says when it cannot", () => {
    assert.equal(size({ waist: 30 })!.size.us, "8");
    assert.equal(size({ hips: 40 }, "loose")!.size.us, "10");
    assert.deepEqual(dressSize({}, "fitted"), { ok: false, reason: "empty" });
    assert.deepEqual(dressSize({ bust: 0 }, "fitted"), { ok: false, reason: "empty" });
    assert.deepEqual(dressSize({ bust: 36, hips: 70 }, "fitted"), { ok: false, reason: "too_big" });
  });

  it("names the letter size for a number", () => {
    assert.equal(letterFor("8"), "M");
    assert.equal(letterFor("10"), "M");
    assert.equal(letterFor("4"), "S");
    assert.equal(letterFor("22"), "XXL");
    assert.equal(letterFor("99"), "");
  });

  it("estimates a size from height and weight, bigger for more weight", () => {
    const us = (h: number, w: number) => {
      const out = dressSizeFromHeightWeight(h, w, "aline");
      return out.ok ? Number(out.result.size.us) : null;
    };
    const light = us(165, 55)!;
    const middle = us(165, 68)!;
    const heavy = us(165, 85)!;
    assert.ok(light < middle && middle < heavy, `${light} ${middle} ${heavy}`);
    assert.ok(light >= 0 && heavy <= 22);
    assert.deepEqual(dressSizeFromHeightWeight(0, 60, "aline"), { ok: false, reason: "empty" });
    assert.deepEqual(dressSizeFromHeightWeight(165, 190, "fitted"), { ok: false, reason: "too_big" });
  });
});
