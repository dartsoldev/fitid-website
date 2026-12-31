import type { Point } from "@/lib/face/shape";

/**
 * Face tracking for the face tools. It runs in the visitor's browser (MediaPipe Face
 * Landmarker), so the photo is never sent to our server. The engine and the model are
 * downloaded from public file servers on first use; the version is pinned to the
 * installed package.
 */
const ENGINE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
/** Longest side the photo is scaled to before tracking: enough detail, quick on a phone. */
const MAX_SIDE = 1024;

interface Tracker {
  detect(image: HTMLCanvasElement): { faceLandmarks: Point[][] };
}

let trackerPromise: Promise<Tracker> | null = null;

/** Download and start the tracker once per page visit. */
function loadTracker(): Promise<Tracker> {
  trackerPromise ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(ENGINE_URL);
    return FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL_URL }, runningMode: "IMAGE", numFaces: 2 });
  })().catch((error) => {
    trackerPromise = null;
    throw error;
  });
  return trackerPromise;
}

async function toCanvas(source: Blob | string): Promise<HTMLCanvasElement> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  try {
    image.src = url;
    await image.decode();
  } finally {
    if (typeof source !== "string") URL.revokeObjectURL(url);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * The tracker misses small faces, as in a full-body photo. So when the whole picture shows
 * no face, look again at the upper part, enlarged: first the top half, then the top-middle third.
 */
function closerLooks(photo: HTMLCanvasElement): (() => HTMLCanvasElement)[] {
  const crop = (x: number, y: number, w: number, h: number) => () => {
    const scale = Math.min(4, MAX_SIDE / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, x, y, w, h, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
  const { width, height } = photo;
  return [() => photo, crop(0, 0, width, height / 2), crop(width / 4, 0, width / 2, height / 3)];
}

/** The one face in a picture, with the picture it was found in. A message when the picture cannot be used. */
export async function findFace(source: Blob | string): Promise<{ canvas: HTMLCanvasElement; points: Point[] } | { problem: string }> {
  const [tracker, photo] = await Promise.all([loadTracker(), toCanvas(source)]);
  let canvas = photo;
  let faces: Point[][] = [];
  for (const look of closerLooks(photo)) {
    canvas = look();
    faces = tracker.detect(canvas).faceLandmarks;
    if (faces.length > 0) break;
  }
  if (faces.length === 0) return { problem: "We could not find a face. Use a clear photo of your face, looking at the camera, in good light." };
  if (faces.length > 1) return { problem: "We found more than one face. Use a photo with only you in it." };
  return { canvas, points: faces[0]! };
}

/**
 * Draw the face onto `target`, cut out of the photo with some room around it.
 * Returns a function that turns a tracked point into its place on `target`, and the zoom used.
 */
export function cropToFace(target: HTMLCanvasElement, photo: HTMLCanvasElement, points: readonly Point[]): { at: (p: Point) => readonly [number, number]; zoom: number } {
  const xs = points.map((p) => p.x * photo.width);
  const ys = points.map((p) => p.y * photo.height);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const side = Math.max(right - left, bottom - top) * 1.9;
  const w = Math.min(side, photo.width);
  const h = Math.min(side * 1.15, photo.height);
  const x = Math.min(Math.max((left + right) / 2 - w / 2, 0), photo.width - w);
  // A little more room above the face than below it, for the hair.
  const y = Math.min(Math.max((top + bottom) / 2 - h * 0.55, 0), photo.height - h);
  const zoom = Math.min(3, Math.max(1, 640 / w));

  target.width = Math.round(w * zoom);
  target.height = Math.round(h * zoom);
  const ctx = target.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(photo, x, y, w, h, 0, 0, target.width, target.height);
  return { at: (p: Point) => [(p.x * photo.width - x) * zoom, (p.y * photo.height - y) * zoom] as const, zoom };
}
