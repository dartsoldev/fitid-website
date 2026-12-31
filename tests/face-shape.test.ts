import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { classifyFace, FACE_POINTS, FACE_SHAPES, faceShapeInfo, measureFace, type Point, type ShapeInput } from "../src/lib/face/shape";

/** Length, forehead, jaw, chin angle, jaw-corner angle: the numbers measured on front-facing portraits. */
const sample = (lengthRatio: number, foreheadRatio: number, jawRatio: number, chinAngle: number, jawAngle: number): ShapeInput => ({
  lengthRatio,
  foreheadRatio,
  jawRatio,
  chinAngle,
  jawAngle,
});

describe("face shape", () => {
  it("matches the portraits the limits were set on", () => {
    const cases: [string, ShapeInput][] = [
      ["round", sample(1.05, 0.86, 0.78, 124, 142)],
      ["round", sample(1.09, 0.87, 0.77, 121, 139)],
      ["round", sample(1.12, 0.92, 0.77, 111, 145)],
      ["round", sample(1.15, 0.85, 0.78, 114, 143)],
      ["square", sample(1.11, 0.83, 0.84, 121, 136)],
      ["square", sample(1.14, 0.85, 0.83, 122, 137)],
      ["triangle", sample(1.15, 0.82, 0.82, 124, 136)],
      ["triangle", sample(1.17, 0.86, 0.84, 125, 132)],
      ["triangle", sample(1.18, 0.79, 0.85, 127, 135)],
      ["oblong", sample(1.19, 0.87, 0.84, 115, 138)],
      ["oblong", sample(1.21, 0.84, 0.82, 110, 144)],
      ["oblong", sample(1.27, 0.75, 0.83, 101, 146)],
      ["oval", sample(1.15, 0.88, 0.83, 112, 140)],
      ["oval", sample(1.22, 0.9, 0.77, 110, 142)],
      ["heart", sample(1.1, 0.87, 0.77, 107, 145)],
      ["diamond", sample(1.13, 0.89, 0.82, 109, 144)],
      ["diamond", sample(1.18, 0.87, 0.8, 116, 138)],
    ];
    for (const [shape, input] of cases) assert.equal(classifyFace(input), shape, JSON.stringify(input));
  });

  it("always returns one of the seven shapes, each with advice", () => {
    for (let length = 0.9; length <= 1.5; length += 0.05)
      for (let jaw = 0.6; jaw <= 1; jaw += 0.05)
        for (const chin of [95, 110, 120, 130]) assert.ok(FACE_SHAPES.includes(classifyFace(sample(length, 0.85, jaw, chin, 140))));
    for (const shape of FACE_SHAPES) {
      assert.ok(faceShapeInfo[shape].glasses.length >= 3, shape);
      assert.ok(faceShapeInfo[shape].summary.length > 20, shape);
    }
  });

  it("measures a face from its points, whatever the picture size", () => {
    const points: Point[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
    const set = (index: number, x: number, y: number) => (points[index] = { x, y });
    set(FACE_POINTS.top, 0.5, 0.2);
    set(FACE_POINTS.chin, 0.5, 0.8);
    set(FACE_POINTS.cheekLeft, 0.25, 0.5);
    set(FACE_POINTS.cheekRight, 0.75, 0.5);
    set(FACE_POINTS.foreheadLeft, 0.3, 0.3);
    set(FACE_POINTS.foreheadRight, 0.7, 0.3);
    set(FACE_POINTS.jawLeft, 0.3, 0.7);
    set(FACE_POINTS.jawRight, 0.7, 0.7);
    set(FACE_POINTS.earLeft, 0.27, 0.6);
    set(FACE_POINTS.earRight, 0.73, 0.6);
    set(FACE_POINTS.noseTip, 0.5, 0.55);
    const small = measureFace(points, 400, 400)!;
    const big = measureFace(points, 1000, 1000)!;
    assert.ok(Math.abs(small.lengthRatio - 1.2) < 1e-9);
    assert.ok(Math.abs(small.foreheadRatio - 0.8) < 1e-9 && Math.abs(small.jawRatio - 0.8) < 1e-9);
    assert.ok(Math.abs(small.lengthRatio - big.lengthRatio) < 1e-9 && Math.abs(small.chinAngle - big.chinAngle) < 1e-9);
    assert.ok(small.turn < 0.01);
    assert.ok(small.chinAngle > 120 && small.chinAngle < 130);
    assert.equal(measureFace(points.slice(0, 100), 400, 400), null);
  });

  it("notices a head turned to one side", () => {
    const points: Point[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
    points[FACE_POINTS.top] = { x: 0.5, y: 0.2 };
    points[FACE_POINTS.chin] = { x: 0.5, y: 0.8 };
    points[FACE_POINTS.cheekLeft] = { x: 0.25, y: 0.5 };
    points[FACE_POINTS.cheekRight] = { x: 0.75, y: 0.5 };
    points[FACE_POINTS.noseTip] = { x: 0.68, y: 0.55 };
    assert.ok(measureFace(points, 400, 400)!.turn > 0.3);
  });
});
