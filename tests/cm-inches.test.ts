import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cmToInches, feetAndInches, heightChart, inchesToCm, mensTrousersForWaist, readNumber, tapeInches, waistChart, womensJeansForWaist } from "../src/lib/size/cm-inches";

describe("cm and inches for body measurements", () => {
  it("converts both ways", () => {
    assert.equal(cmToInches(90), 35.4);
    assert.equal(cmToInches(80), 31.5);
    assert.equal(cmToInches(100), 39.4);
    assert.equal(cmToInches(2.54), 1);
    assert.equal(inchesToCm(32), 81.3);
    assert.equal(inchesToCm(1), 2.5);
    assert.equal(cmToInches(inchesToCm(34)), 34);
  });

  it("writes inches the way a tape measure shows them", () => {
    assert.equal(tapeInches(35.43), "35 1/2");
    assert.equal(tapeInches(31.5), "31 1/2");
    assert.equal(tapeInches(30), "30");
    assert.equal(tapeInches(29.9), "30");
    assert.equal(tapeInches(27.8), "27 3/4");
  });

  it("writes heights in feet and inches", () => {
    assert.equal(feetAndInches(170), "5 ft 7 in");
    assert.equal(feetAndInches(183), "6 ft 0 in");
    assert.equal(feetAndInches(152.4), "5 ft 0 in");
  });

  it("reads what people type, and refuses what is not a size", () => {
    assert.equal(readNumber(" 90 "), 90);
    assert.equal(readNumber("35,5"), 35.5);
    for (const bad of ["", " ", "abc", "-5", "0", "1e999"]) assert.equal(readNumber(bad), null, bad);
  });

  it("suggests the usual sizes for a waist", () => {
    assert.deepEqual(mensTrousersForWaist(32), { us: "32", eu: "48" });
    assert.deepEqual(mensTrousersForWaist(90 / 2.54), { us: "36", eu: "52" });
    assert.equal(mensTrousersForWaist(33)?.us, "34");
    assert.equal(mensTrousersForWaist(20), null);
    assert.equal(mensTrousersForWaist(50), null);
    assert.deepEqual(womensJeansForWaist(27), { jeans: "28", us: "6" });
    assert.equal(womensJeansForWaist(45), null);
  });

  it("has charts that only go up", () => {
    assert.equal(waistChart[0]!.cm, 60);
    assert.equal(waistChart.at(-1)!.cm, 120);
    assert.ok(waistChart.every((row, i) => i === 0 || row.inches > waistChart[i - 1]!.inches));
    assert.equal(heightChart.find((row) => row.cm === 170)?.text, "5 ft 7 in");
  });
});
