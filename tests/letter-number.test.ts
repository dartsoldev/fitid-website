import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cmText,
  euNumbers,
  evenSizes,
  inchesText,
  letterForChest,
  letterForNumber,
  letterForWaist,
  listText,
  MEN_CHESTS,
  MEN_WAISTS,
  menLetters,
  numbersText,
  ukNumbers,
  WOMEN_NUMBERS,
  womenLetter,
  womenLetters,
  womenPlus,
} from "../src/lib/size/letter-number";

describe("women's letters and numbers", () => {
  it("answers the common questions", () => {
    assert.equal(letterForNumber(8)?.letter, "M");
    assert.equal(letterForNumber(4)?.letter, "S");
    assert.equal(letterForNumber(6)?.letter, "S");
    assert.equal(letterForNumber(12)?.letter, "L");
    assert.equal(letterForNumber(16)?.letter, "XL");
    assert.equal(letterForNumber(0)?.letter, "XS");
    assert.deepEqual(womenLetter("m")?.us, [8, 10]);
    assert.deepEqual(womenLetter("XL")?.us, [16, 18]);
    assert.equal(letterForNumber(7), null);
    assert.equal(womenLetter("Q"), null);
  });

  it("gives every number on the chart a letter", () => {
    for (const us of WOMEN_NUMBERS) assert.ok(letterForNumber(us), `size ${us}`);
  });

  it("has ranges that join up with no gap, small to large", () => {
    for (const rows of [womenLetters, womenPlus]) {
      for (let i = 1; i < rows.length; i += 1) {
        for (const part of ["bust", "waist", "hips"] as const) {
          assert.equal(rows[i]![part][0], rows[i - 1]![part][1], `${rows[i]!.letter} ${part}`);
          assert.ok(rows[i]![part][1] > rows[i]![part][0]);
        }
      }
    }
  });

  it("turns US numbers into UK and EU", () => {
    assert.deepEqual(ukNumbers([8, 10]), [12, 14]);
    assert.deepEqual(euNumbers([8, 10]), [40, 42]);
  });
});

describe("men's letters and inch sizes", () => {
  it("has ranges that join up with no gap", () => {
    for (let i = 1; i < menLetters.length; i += 1) {
      for (const part of ["chest", "waist", "hips"] as const) assert.equal(menLetters[i]![part][0], menLetters[i - 1]![part][1]);
    }
  });

  it("lists the even inch sizes inside a range", () => {
    assert.deepEqual(evenSizes([37.5, 41]), [38, 40]);
    assert.deepEqual(evenSizes([41, 44]), [42]);
    assert.deepEqual(evenSizes([44, 48.5]), [44, 46, 48]);
    assert.deepEqual(evenSizes([29, 32]), [30]);
  });

  it("finds the letter for a jacket or a trouser size, and back again", () => {
    assert.equal(letterForChest(40)?.letter, "M");
    assert.equal(letterForChest(42)?.letter, "L");
    assert.equal(letterForChest(44)?.letter, "XL");
    assert.equal(letterForWaist(32)?.letter, "M");
    assert.equal(letterForWaist(36)?.letter, "L");
    assert.equal(letterForChest(20), null);
    for (const chest of MEN_CHESTS) assert.ok(evenSizes(letterForChest(chest)!.chest).includes(chest));
    for (const waist of MEN_WAISTS) assert.ok(evenSizes(letterForWaist(waist)!.waist).includes(waist));
    assert.equal(new Set(MEN_CHESTS).size, MEN_CHESTS.length);
  });
});

describe("words", () => {
  it("writes ranges and lists plainly", () => {
    assert.equal(inchesText([29, 31.5]), "29 to 31.5 in");
    assert.equal(cmText([29, 31.5]), "74 to 80 cm");
    assert.equal(numbersText([8, 10]), "8 to 10");
    assert.equal(numbersText([0]), "0");
    assert.equal(listText([8, 10]), "8 or 10");
    assert.equal(listText([44, 46, 48]), "44, 46 or 48");
    assert.equal(listText([36]), "36");
  });
});
