import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { collarForNeck, collarRows, dressShirtFor, letterForChest, letterRows, sleeveFor } from "../src/lib/size/shirt";

const letter = (chest: number) => {
  const out = letterForChest(chest);
  return out && out.ok ? out.row.size : out;
};

describe("men's shirt size calculator", () => {
  it("matches the Nike men's tops chart, with no gaps", () => {
    assert.equal(letter(36), "S");
    assert.equal(letter(37.5), "M");
    assert.equal(letter(40.9), "M");
    assert.equal(letter(41), "L");
    assert.equal(letter(46), "XL");
    assert.equal(letter(57.9), "3XL");
    for (let i = 1; i < letterRows.length; i++) assert.equal(letterRows[i]!.min, letterRows[i - 1]!.max);
  });

  it("says when a chest is outside the chart or not a number", () => {
    assert.deepEqual(letterForChest(30), { ok: false, reason: "too_small" });
    assert.deepEqual(letterForChest(58), { ok: false, reason: "too_big" });
    assert.equal(letterForChest(0), null);
    assert.equal(letterForChest(Number.NaN), null);
  });

  it("names the next size when the chest is near the top of a size", () => {
    const near = letterForChest(40.5);
    assert.ok(near && near.ok && near.next?.size === "L");
    const middle = letterForChest(39);
    assert.ok(middle && middle.ok && middle.next === null);
    const top = letterForChest(57.5);
    assert.ok(top && top.ok && top.next === null);
  });

  it("rounds a neck up to the next half inch collar", () => {
    assert.equal(collarForNeck(15), 15);
    assert.equal(collarForNeck(15.1), 15.5);
    assert.equal(collarForNeck(15.5), 15.5);
    assert.equal(collarForNeck(13.6), 14);
    assert.equal(collarForNeck(19.5), 19.5);
    assert.equal(collarForNeck(13), null);
    assert.equal(collarForNeck(20), null);
    assert.equal(new Set(collarRows.flatMap((row) => row.collars)).size, 12);
  });

  it("groups sleeves the way dress shirts are sold", () => {
    assert.equal(sleeveFor(32), "32-33");
    assert.equal(sleeveFor(33.9), "32-33");
    assert.equal(sleeveFor(34), "34-35");
    assert.equal(sleeveFor(35.5), "34-35");
    assert.equal(sleeveFor(37), "36-37");
    assert.equal(sleeveFor(39.5), "38-39");
    assert.equal(sleeveFor(31.6), "32-33");
    assert.equal(sleeveFor(30), null);
    assert.equal(sleeveFor(40), null);
  });

  it("builds a full dress shirt size", () => {
    assert.deepEqual(dressShirtFor(15.3, 34.5), { collar: 15.5, collarCm: 39, letter: "M", sleeve: "34-35" });
    assert.deepEqual(dressShirtFor(16), { collar: 16, collarCm: 41, letter: "L", sleeve: null });
    assert.equal(dressShirtFor(18.5)?.letter, "XXL");
    assert.equal(dressShirtFor(18.5)?.collarCm, 47);
    assert.equal(dressShirtFor(12), null);
  });
});
