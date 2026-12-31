/**
 * Where a pair of glasses sits on a tracked face, and the frame styles we draw.
 * Pure functions, shared by the try-on tool and its tests.
 *
 * The frames are our own simple drawings of common styles, not products. The size
 * is set from the width of the face in the photo, so it shows the look of a style,
 * not how a real frame of a given size in millimetres would fit.
 */
import { faceShapeInfo, type FaceShape, type Point } from "./shape";

/** MediaPipe point numbers used here (left and right as seen in the picture). */
export const GLASSES_POINTS = {
  eyeOuterLeft: 33,
  eyeInnerLeft: 133,
  eyeInnerRight: 362,
  eyeOuterRight: 263,
  templeLeft: 127,
  templeRight: 356,
} as const;

export interface GlassesPlace {
  /** The point halfway between the eyes, in picture pixels. */
  x: number;
  y: number;
  /** Tilt of the line through the eyes, in radians. 0 when the head is level. */
  angle: number;
  /** Half the width of the frame: half the width of the face at the temples. */
  half: number;
  /** Distance between the centres of the two eyes. */
  eyeGap: number;
}

/** Share of the face width at the temples that a frame covers. */
const FRAME_SHARE = 0.97;

export function placeGlasses(points: readonly Point[], width: number, height: number): GlassesPlace | null {
  const needed = Object.values(GLASSES_POINTS);
  if (needed.some((index) => !points[index])) return null;
  const at = (index: number) => ({ x: points[index]!.x * width, y: points[index]!.y * height });
  const middle = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const leftEye = middle(at(GLASSES_POINTS.eyeOuterLeft), at(GLASSES_POINTS.eyeInnerLeft));
  const rightEye = middle(at(GLASSES_POINTS.eyeInnerRight), at(GLASSES_POINTS.eyeOuterRight));
  const templeLeft = at(GLASSES_POINTS.templeLeft);
  const templeRight = at(GLASSES_POINTS.templeRight);
  const eyeGap = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);
  const faceWidth = Math.hypot(templeRight.x - templeLeft.x, templeRight.y - templeLeft.y);
  if (eyeGap < 4 || faceWidth < eyeGap) return null;
  const centre = middle(leftEye, rightEye);
  return {
    x: centre.x,
    y: centre.y,
    angle: Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x),
    half: (faceWidth * FRAME_SHARE) / 2,
    eyeGap,
  };
}

export type FrameStyle = "rectangle" | "square" | "round" | "oval" | "aviator" | "cat-eye" | "browline";

export interface FrameInfo {
  name: string;
  /** The name used in the face shape advice, to match the two. */
  advice: string;
  look: string;
  /** Half the lens width, as a share of half the frame width. */
  lens: number;
  /** Lens height divided by lens width. */
  tall: number;
  /** Rim thickness, as a share of half the frame width. */
  rim: number;
}

export const frames: Record<FrameStyle, FrameInfo> = {
  rectangle: { name: "Rectangle", advice: "Rectangular", look: "Wide, low lenses with clear corners. Sharp and businesslike.", lens: 0.4, tall: 0.6, rim: 0.034 },
  square: { name: "Square", advice: "Square", look: "Lenses about as tall as they are wide. Bold and modern.", lens: 0.385, tall: 0.84, rim: 0.038 },
  round: { name: "Round", advice: "Round", look: "Circular lenses. Soft, classic and a little bookish.", lens: 0.35, tall: 0.97, rim: 0.02 },
  oval: { name: "Oval", advice: "Oval", look: "Wider than tall, with no corners. Quiet and easy to wear.", lens: 0.39, tall: 0.7, rim: 0.024 },
  aviator: { name: "Aviator", advice: "Aviator", look: "Thin metal, teardrop lenses and a double bridge.", lens: 0.415, tall: 0.86, rim: 0.014 },
  "cat-eye": { name: "Cat-eye", advice: "Cat-eye", look: "The top outer corners sweep up. Lifts the face.", lens: 0.4, tall: 0.68, rim: 0.036 },
  browline: { name: "Browline", advice: "Browline", look: "A heavy top bar, like an eyebrow, over a thin lower rim.", lens: 0.395, tall: 0.74, rim: 0.016 },
};

export const FRAME_STYLES = Object.keys(frames) as FrameStyle[];

/** The frame styles our face shape advice names for a shape, in the advice's order. */
export function framesFor(shape: FaceShape): FrameStyle[] {
  const names = faceShapeInfo[shape].glasses;
  return FRAME_STYLES.filter((style) => names.includes(frames[style].advice)).sort(
    (a, b) => names.indexOf(frames[a].advice) - names.indexOf(frames[b].advice),
  );
}

export interface FrameSize {
  /** Half the lens width and half the lens height, in pixels. */
  a: number;
  b: number;
  rim: number;
  /** From the middle of the glasses to the centre of each lens. */
  offset: number;
  /** From the middle of the glasses to the outer end of the frame. */
  half: number;
}

/** Sizes in pixels for one style on one face. `size` is the visitor's own adjustment (1 is as measured). */
export function frameSize(style: FrameStyle, place: GlassesPlace, size = 1): FrameSize {
  const frame = frames[style];
  const half = place.half * size;
  const offset = place.eyeGap / 2;
  // Always leave room for a bridge between the lenses.
  const a = Math.min(frame.lens * half, offset * 0.9);
  return { a, b: a * frame.tall, rim: Math.max(1.5, frame.rim * half), offset, half: Math.max(half, offset + a) };
}
