import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { classifyShape, cmToIn, findShape, inToCm, measureInRange, shapeInfo } from "../src/lib/size/body-shape";

describe("classifyShape", () => {
  const cases: [string, number, number, number, number | undefined][] = [
    ["hourglass", 36, 26, 37, undefined],
    ["hourglass", 36, 27, 35, undefined],
    ["top-hourglass", 40, 30, 37, undefined],
    ["bottom-hourglass", 34, 27, 38, undefined],
    ["bottom-hourglass", 34, 27, 38, 31],
    ["spoon", 34, 27, 38, 33],
    ["pear", 36, 33, 41, undefined],
    ["pear", 34, 30, 46, undefined],
    ["inverted-triangle", 42, 35, 37, undefined],
    ["inverted-triangle", 50, 34, 38, undefined],
    ["rectangle", 36, 31, 37, undefined],
    ["rectangle", 38, 32, 36, undefined],
    ["round", 40, 42, 41, undefined],
  ];
  for (const [shape, chest, waist, hips, highHip] of cases) {
    it(`${chest}-${waist}-${hips}${highHip ? ` (high hip ${highHip})` : ""} is ${shape}`, () => {
      assert.equal(classifyShape({ chest, waist, hips, highHip }), shape);
    });
  }

  it("agrees with the published formulas wherever they give an answer", () => {
    for (let b = 28; b <= 56; b += 0.5) {
      for (let w = 22; w <= 54; w += 1) {
        for (let h = 30; h <= 58; h += 0.5) {
          if (w >= b && w >= h) continue;
          const allowed: string[] = [];
          if (b - h <= 1 && h - b < 3.6 && (b - w >= 9 || h - w >= 10)) allowed.push("hourglass");
          if (h - b >= 3.6 && h - b < 10 && h - w >= 9) allowed.push("bottom-hourglass");
          if (b - h > 1 && b - h < 10 && b - w >= 9) allowed.push("top-hourglass");
          if (h - b >= 3.6 && h - w < 9) allowed.push("pear");
          if (b - h >= 3.6 && b - w < 9) allowed.push("inverted-triangle");
          if (h - b < 3.6 && b - h < 3.6 && b - w < 9 && h - w < 10) allowed.push("rectangle");
          const got = classifyShape({ chest: b, waist: w, hips: h });
          if (allowed.length) assert.ok(allowed.includes(got), `${b}-${w}-${h}: ${got}, expected ${allowed.join(" or ")}`);
          else assert.ok(Math.abs(b - h) >= 10, `${b}-${w}-${h} has no published shape`);
        }
      }
    }
  });
});

describe("findShape", () => {
  it("names nearby shapes only when the numbers are close to a line", () => {
    assert.deepEqual(findShape({ chest: 36, waist: 27, hips: 36 }).nearby, ["rectangle"]);
    assert.deepEqual(findShape({ chest: 36, waist: 31, hips: 36.5 }).nearby, []);
  });

  it("asks for the high hip only when it could change the answer", () => {
    assert.equal(findShape({ chest: 34, waist: 27, hips: 38 }).highHipWouldHelp, true);
    assert.equal(findShape({ chest: 34, waist: 27, hips: 38, highHip: 31 }).highHipWouldHelp, false);
    assert.equal(findShape({ chest: 40, waist: 34, hips: 38 }).highHipWouldHelp, false);
  });
});

describe("words and units", () => {
  it("uses plain, kind words", () => {
    for (const info of Object.values(shapeInfo)) {
      assert.doesNotMatch(JSON.stringify(info), /\b(bra|band|cup|bust|flatter\w*|hide|slim\w*|problem)\b/i);
    }
  });

  it("converts and checks measurements", () => {
    assert.equal(inToCm(36), 91.5);
    assert.equal(cmToIn(91.44), 36);
    assert.ok(measureInRange(36) && !measureInRange(8) && !measureInRange(200) && !measureInRange(Number.NaN));
  });
});
