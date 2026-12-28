/**
 * The free body shape calculator (/tools/body-shape-calculator): pure functions.
 *
 * The rules are the published FFIT for Apparel formulas (Female Figure
 * Identification Technique, North Carolina State University), as listed at
 * en.wikipedia.org/wiki/Female_body_shape and read on 2026-12-28. All in inches.
 *
 * Two things are ours, and the page says so:
 *  - "round", for a waist that is the widest part. FFIT needs more measurements for that shape.
 *  - very large differences the formulas leave out go to the closest shape.
 */
export type BodyShape =
  | "hourglass"
  | "top-hourglass"
  | "bottom-hourglass"
  | "spoon"
  | "pear"
  | "inverted-triangle"
  | "rectangle"
  | "round";

export interface BodyMeasurements {
  chest: number;
  waist: number;
  hips: number;
  /** Around the top of the hip bones. Optional: it is only needed to recognise the spoon shape. */
  highHip?: number;
}

export interface ShapeResult {
  shape: BodyShape;
  /** Shapes you would get if the tape sat half an inch higher or lower on one measurement. */
  nearby: BodyShape[];
  /** True when the high hip measurement could change the answer and was not given. */
  highHipWouldHelp: boolean;
}

export const MEASURE_IN = { min: 20, max: 80 } as const;
const CM_PER_INCH = 2.54;
const SPOON_RATIO = 1.193;
const TAPE_SLIP_IN = 0.5;

export const inToCm = (inches: number) => Math.round(inches * CM_PER_INCH * 2) / 2;
export const cmToIn = (cm: number) => Math.round((cm / CM_PER_INCH) * 100) / 100;

export function measureInRange(inches: number): boolean {
  return Number.isFinite(inches) && inches >= MEASURE_IN.min && inches <= MEASURE_IN.max;
}

/** Spoon needs the high hip. These are the rules it must meet before that number matters. */
const couldBeSpoon = ({ chest, waist, hips }: BodyMeasurements) => hips - chest > 2 && hips - waist >= 7;

export function classifyShape(m: BodyMeasurements): BodyShape {
  const hipsOverChest = m.hips - m.chest;
  const chestOverHips = -hipsOverChest;
  const chestOverWaist = m.chest - m.waist;
  const hipsOverWaist = m.hips - m.waist;

  if (m.waist >= m.chest && m.waist >= m.hips) return "round";
  if (m.highHip !== undefined && couldBeSpoon(m) && m.highHip / m.waist >= SPOON_RATIO) return "spoon";
  if (hipsOverChest >= 3.6) return hipsOverWaist >= 9 && hipsOverChest < 10 ? "bottom-hourglass" : "pear";
  if (chestOverHips > 1 && chestOverHips < 10 && chestOverWaist >= 9) return "top-hourglass";
  if (chestOverHips >= 3.6) return "inverted-triangle";
  if (chestOverHips <= 1 && (chestOverWaist >= 9 || hipsOverWaist >= 10)) return "hourglass";
  return "rectangle";
}

export function findShape(m: BodyMeasurements): ShapeResult {
  const shape = classifyShape(m);
  const nearby = new Set<BodyShape>();
  for (const key of ["chest", "waist", "hips", "highHip"] as const) {
    const value = m[key];
    if (value === undefined) continue;
    for (const slip of [-TAPE_SLIP_IN, TAPE_SLIP_IN]) nearby.add(classifyShape({ ...m, [key]: value + slip }));
  }
  nearby.delete(shape);
  return { shape, nearby: [...nearby], highHipWouldHelp: m.highHip === undefined && couldBeSpoon(m) };
}

export interface ShapeInfo {
  name: string;
  /** What the numbers say, in one line. */
  meaning: string;
  /** Where clothes often do not sit right, and what to do about it. */
  fit: string;
  tips: readonly [string, string, string];
  /** Half widths of the little drawing: shoulders, waist, hips. */
  figure: readonly [number, number, number];
}

export const shapeInfo: Record<BodyShape, ShapeInfo> = {
  hourglass: {
    name: "Hourglass",
    meaning: "Your chest and hips are about the same, and your waist is clearly smaller.",
    fit: "Straight dresses and shirts can fit your chest and hips but hang loose at the waist.",
    tips: ["Look for wrap dresses, belts and seams at the waist.", "Pick a dress by your chest and hips, then take in the waist if needed.", "In jeans, look for stretch or a 'curvy' cut so the back does not gap."],
    figure: [34, 20, 34],
  },
  "top-hourglass": {
    name: "Top hourglass",
    meaning: "Your waist is clearly smaller, and your chest is a little wider than your hips.",
    fit: "Shirts with buttons can pull at the chest while the waist is loose.",
    tips: ["Choose tops by your chest, not your waist.", "Knits and stretch fabrics follow both without pulling.", "In a dress set or a suit, you may need the top one size larger than the bottom."],
    figure: [37, 20, 31],
  },
  "bottom-hourglass": {
    name: "Bottom hourglass",
    meaning: "Your waist is clearly smaller, and your hips are wider than your chest.",
    fit: "Pants that fit your hips can gap at the back of the waist.",
    tips: ["Choose pants and skirts by your hips, then take in the waist.", "Dresses that flare from the waist need only your chest and waist to fit.", "You may need a smaller size on top than on the bottom, so sets sold as one size can be hard."],
    figure: [31, 20, 37],
  },
  spoon: {
    name: "Spoon",
    meaning: "Your hips are wider than your chest, and they start to curve out high, close to your waist.",
    fit: "High-waisted pants and pencil skirts can feel tight just under the waistband.",
    tips: ["Measure your high hip too, and compare it with the waistband area.", "Try a mid rise, or a high rise with stretch.", "A-line skirts and dresses leave room where you need it."],
    figure: [29, 21, 38],
  },
  pear: {
    name: "Pear (triangle)",
    meaning: "Your hips are wider than your chest, with a softer curve at the waist.",
    fit: "Pants that fit your hips can be loose at the waist, and dresses can be loose on top.",
    tips: ["Choose pants and skirts by your hips.", "Separates are easier than dresses, because each half can be its own size.", "A-line and wide-leg shapes give your hips room."],
    figure: [28, 25, 37],
  },
  "inverted-triangle": {
    name: "Inverted triangle",
    meaning: "Your chest is wider than your hips, with a small difference at the waist.",
    fit: "Tops and jackets can be tight across the chest and shoulders but loose lower down.",
    tips: ["Choose tops, dresses and jackets by your chest.", "Stretch or raglan sleeves give your shoulders room.", "Skirts and pants often fit best one size smaller than your tops."],
    figure: [38, 27, 28],
  },
  rectangle: {
    name: "Rectangle",
    meaning: "Your chest and hips are close, and your waist is not much smaller.",
    fit: "Dresses with a very narrow waist can be tight in the middle even when the rest fits.",
    tips: ["Check the waist number in the size chart first for fitted dresses.", "Straight, shift and slip shapes usually fit as they are.", "Want a waist line? A belt or a wrap adds one."],
    figure: [33, 28, 33],
  },
  round: {
    name: "Round (apple)",
    meaning: "Your waist is as wide as your chest and hips, or wider.",
    fit: "Fitted tops can be tight in the middle, and pants can be loose at the legs when the waist fits.",
    tips: ["For fitted clothes, choose your size by your waist.", "Empire and swing shapes leave room in the middle.", "Pull-on or stretch waistbands are often easier than a fixed waist."],
    figure: [33, 36, 33],
  },
};
