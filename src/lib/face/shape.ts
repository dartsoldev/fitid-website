/**
 * Face shape from face-tracking points. Pure functions, shared by the tool and its tests.
 *
 * The points come from MediaPipe Face Landmarker (478 points per face, each with x and y
 * from 0 to 1 across the picture). We measure four widths and one length, turn them into
 * ratios (so the size of the photo does not matter) and match the ratios to a shape.
 *
 * It is an estimate from one photo, not a measurement of the person: the top point sits
 * on the forehead, not at the hairline, and head tilt, hair and the camera lens all move it.
 */
export type FaceShape = "oval" | "round" | "square" | "oblong" | "heart" | "diamond" | "triangle";

export interface Point {
  x: number;
  y: number;
}

/** MediaPipe point numbers used here (left and right as seen in the picture). */
export const FACE_POINTS = {
  top: 10,
  chin: 152,
  foreheadLeft: 54,
  foreheadRight: 284,
  cheekLeft: 234,
  cheekRight: 454,
  jawLeft: 172,
  jawRight: 397,
  /** On the jaw below each ear: with the jaw point and the chin, it gives the corner of the jaw. */
  earLeft: 132,
  earRight: 361,
  noseTip: 1,
} as const;

export interface FaceMeasures {
  /** Top of the tracked forehead to the chin, in picture pixels. */
  length: number;
  forehead: number;
  cheeks: number;
  jaw: number;
  /** Length divided by cheek width. */
  lengthRatio: number;
  /** Forehead width divided by cheek width. */
  foreheadRatio: number;
  /** Jaw width divided by cheek width. */
  jawRatio: number;
  /** Angle at the chin between the two jaw points, in degrees. Small is pointed, large is broad. */
  chinAngle: number;
  /** Angle at the corner of the jaw, in degrees (average of both sides). Small is a sharp, square corner. */
  jawAngle: number;
  /** 0 when the nose is exactly between the cheeks; near 1 when the head is turned far to one side. */
  turn: number;
}

const distance = (a: Point, b: Point, width: number, height: number) => Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);

/** Measure one face. `width` and `height` are the picture's size in pixels. */
export function measureFace(points: readonly Point[], width: number, height: number): FaceMeasures | null {
  const p = (index: number) => points[index];
  const needed = Object.values(FACE_POINTS);
  if (needed.some((index) => !p(index))) return null;
  const d = (a: number, b: number) => distance(p(a)!, p(b)!, width, height);

  const length = d(FACE_POINTS.top, FACE_POINTS.chin);
  const forehead = d(FACE_POINTS.foreheadLeft, FACE_POINTS.foreheadRight);
  const cheeks = d(FACE_POINTS.cheekLeft, FACE_POINTS.cheekRight);
  const jaw = d(FACE_POINTS.jawLeft, FACE_POINTS.jawRight);
  if (!(cheeks > 0) || !(length > 0)) return null;

  const angle = (a: number, corner: number, b: number) => {
    const o = p(corner)!;
    const ax = (p(a)!.x - o.x) * width;
    const ay = (p(a)!.y - o.y) * height;
    const bx = (p(b)!.x - o.x) * width;
    const by = (p(b)!.y - o.y) * height;
    const cos = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1);
    return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
  };
  const chinAngle = angle(FACE_POINTS.jawLeft, FACE_POINTS.chin, FACE_POINTS.jawRight);
  const jawAngle =
    (angle(FACE_POINTS.earLeft, FACE_POINTS.jawLeft, FACE_POINTS.chin) + angle(FACE_POINTS.earRight, FACE_POINTS.jawRight, FACE_POINTS.chin)) / 2;

  const left = d(FACE_POINTS.cheekLeft, FACE_POINTS.noseTip);
  const right = d(FACE_POINTS.cheekRight, FACE_POINTS.noseTip);
  const turn = Math.abs(left - right) / Math.max(left, right);

  return { length, forehead, cheeks, jaw, lengthRatio: length / cheeks, foreheadRatio: forehead / cheeks, jawRatio: jaw / cheeks, chinAngle, jawAngle, turn };
}

/**
 * The numbers each shape is built around. Set on 1 Jan 2027 from 21 front-facing public
 * portraits whose shape style guides commonly agree on, measured with this tracker.
 * The tracker's ratios sit in narrow bands (jaw 0.77 to 0.85 of the cheek width, length
 * 1.05 to 1.27), so these limits are close together on purpose.
 */
export const SHAPE_LIMITS = {
  /** Length over cheek width: at or above this, the face is long. */
  long: 1.185,
  /** Jaw over cheek width: at or above this, the jaw is wide. */
  wideJaw: 0.815,
  /** Jaw over cheek width: below this, the jaw is narrow. */
  narrowJaw: 0.805,
  /** Chin angle: at or above this, the chin is very broad (triangle). */
  broadChin: 123.5,
  /** Chin angle: at or above this with a sharp jaw corner, the jaw is square. */
  squareChin: 118,
  /** Jaw corner angle: at or below this, the corner is sharp. */
  sharpJaw: 138.5,
  /** Chin angle: at or below this, the chin is pointed. */
  pointedChin: 110.5,
  /** Forehead minus jaw: at or above this, the face narrows clearly towards the chin. */
  taper: 0.09,
  /** A head turned more than this gives unreliable widths. */
  maxTurn: 0.3,
} as const;

export type ShapeInput = Pick<FaceMeasures, "lengthRatio" | "foreheadRatio" | "jawRatio" | "chinAngle" | "jawAngle">;

/** Match the measurements to the closest of seven shapes. The order of the checks matters. */
export function classifyFace(m: ShapeInput): FaceShape {
  const L = SHAPE_LIMITS;
  const taper = m.foreheadRatio - m.jawRatio;
  const wideJaw = m.jawRatio >= L.wideJaw;
  const long = m.lengthRatio >= L.long;

  // Jaw as wide as the forehead, with a very broad chin.
  if (wideJaw && m.chinAngle >= L.broadChin && taper <= 0.03) return "triangle";
  // Long, with straight sides down to a wide jaw.
  if (long && wideJaw) return "oblong";
  // Not long, with a wide jaw and sharp corners.
  if (wideJaw && m.jawAngle <= L.sharpJaw && m.chinAngle >= L.squareChin) return "square";
  if (long) return "oval";
  // Short or medium faces from here on.
  if (taper >= L.taper && m.chinAngle <= L.pointedChin) return "heart";
  if (m.jawRatio >= 0.79 && m.jawRatio < 0.825 && m.chinAngle <= 116.5 && taper < L.taper) return "diamond";
  if (m.jawRatio < L.narrowJaw) return "round";
  return "oval";
}

export interface ShapeInfo {
  name: string;
  /** One sentence in plain words. */
  summary: string;
  /** Frame styles that are commonly suggested for this shape. */
  glasses: string[];
  /** Frames that are commonly said to work less well. */
  avoid: string;
}

/** Common styling advice from eyewear guides: frames usually contrast with the face's lines. */
export const faceShapeInfo: Record<FaceShape, ShapeInfo> = {
  oval: {
    name: "Oval",
    summary: "Your face is a little longer than it is wide, with a gently rounded jaw.",
    glasses: ["Rectangular", "Square", "Aviator", "Most other styles"],
    avoid: "Very large frames that hide the balanced lines of your face.",
  },
  round: {
    name: "Round",
    summary: "Your face is about as wide as it is long, with soft, curved lines.",
    glasses: ["Rectangular", "Square", "Angular frames", "Browline"],
    avoid: "Small round frames, which repeat the curve of the face.",
  },
  square: {
    name: "Square",
    summary: "Your forehead, cheeks and jaw are close in width, with a strong jawline.",
    glasses: ["Round", "Oval", "Aviator", "Thin metal frames"],
    avoid: "Boxy, sharp-cornered frames, which repeat the angles of the jaw.",
  },
  oblong: {
    name: "Oblong",
    summary: "Your face is clearly longer than it is wide, with fairly straight sides.",
    glasses: ["Tall or oversized frames", "Square", "Aviator", "Frames with a strong top line"],
    avoid: "Small, narrow frames, which make the face look longer.",
  },
  heart: {
    name: "Heart",
    summary: "Your forehead is the widest part, and your face narrows to the chin.",
    glasses: ["Bottom-heavy frames", "Round", "Oval", "Light or rimless frames"],
    avoid: "Frames with heavy, decorated tops, which widen the forehead.",
  },
  diamond: {
    name: "Diamond",
    summary: "Your cheekbones are the widest part, with a narrower forehead and jaw.",
    glasses: ["Oval", "Cat-eye", "Rimless", "Browline"],
    avoid: "Narrow frames that are less wide than your cheekbones.",
  },
  triangle: {
    name: "Triangle",
    summary: "Your jaw is wider than your forehead.",
    glasses: ["Browline", "Cat-eye", "Frames with a strong or colored top", "Aviator"],
    avoid: "Bottom-heavy frames, which add width at the jaw.",
  },
};

export const FACE_SHAPES = Object.keys(faceShapeInfo) as FaceShape[];
