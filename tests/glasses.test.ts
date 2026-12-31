import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FRAME_STYLES, frameSize, frames, framesFor, GLASSES_POINTS, placeGlasses } from "../src/lib/face/glasses";
import { FACE_SHAPES, type Point } from "../src/lib/face/shape";

/** A face of 478 points with only the ones the glasses need set, in a 1000 x 1000 picture. */
function face(set: Partial<Record<keyof typeof GLASSES_POINTS, [number, number]>>): Point[] {
  const base: Record<keyof typeof GLASSES_POINTS, [number, number]> = {
    templeLeft: [300, 500],
    eyeOuterLeft: [350, 500],
    eyeInnerLeft: [450, 500],
    eyeInnerRight: [550, 500],
    eyeOuterRight: [650, 500],
    templeRight: [700, 500],
    ...set,
  };
  const points: Point[] = Array.from({ length: 478 }, () => ({ x: 0, y: 0 }));
  for (const [name, [x, y]] of Object.entries(base)) points[GLASSES_POINTS[name as keyof typeof GLASSES_POINTS]] = { x: x / 1000, y: y / 1000 };
  return points;
}

describe("placeGlasses", () => {
  it("centres the glasses between the eyes on a level face", () => {
    const place = placeGlasses(face({}), 1000, 1000)!;
    assert.equal(Math.round(place.x), 500);
    assert.equal(Math.round(place.y), 500);
    assert.equal(Math.round(place.eyeGap), 200);
    assert.ok(Math.abs(place.angle) < 1e-9);
    assert.ok(place.half > 185 && place.half < 200);
  });

  it("follows a tilted head", () => {
    const place = placeGlasses(face({ eyeOuterLeft: [350, 480], eyeInnerLeft: [450, 490], eyeInnerRight: [550, 510], eyeOuterRight: [650, 520] }), 1000, 1000)!;
    assert.ok(place.angle > 0.05 && place.angle < 0.2);
  });

  it("gives nothing when points are missing or the face is too small", () => {
    assert.equal(placeGlasses([], 1000, 1000), null);
    assert.equal(placeGlasses(face({}), 5, 5), null);
  });
});

describe("frames", () => {
  it("always leaves a bridge and stays inside the frame width", () => {
    const place = placeGlasses(face({}), 1000, 1000)!;
    for (const style of FRAME_STYLES) {
      for (const size of [0.8, 1, 1.25]) {
        const s = frameSize(style, place, size);
        assert.ok(s.a < s.offset, `${style} at ${size} has no bridge`);
        assert.ok(s.offset + s.a <= s.half + 1e-9, `${style} at ${size} is wider than the frame`);
        assert.ok(s.b > 0 && s.rim >= 1.5);
      }
    }
  });

  it("suggests at least one drawn style for every face shape", () => {
    for (const shape of FACE_SHAPES) {
      const suggested = framesFor(shape);
      assert.ok(suggested.length >= 1, shape);
      assert.ok(suggested.every((style) => style in frames));
    }
  });
});
