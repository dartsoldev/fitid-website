"use client";

import { useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { classifyFace, FACE_POINTS, faceShapeInfo, measureFace, SHAPE_LIMITS, type FaceMeasures, type FaceShape, type Point } from "@/lib/face/shape";
import { cn } from "@/lib/utils";

/**
 * Face tracking runs in the visitor's browser (MediaPipe Face Landmarker), so the photo is
 * never sent to our server. The engine and the model are downloaded from Google's public
 * file servers on first use; the version is pinned to the installed package.
 */
const ENGINE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
/** Longest side the photo is scaled to before tracking: enough detail, quick on a phone. */
const MAX_SIDE = 1024;

type Phase = "idle" | "loading" | "done" | "error";

interface Result {
  shape: FaceShape;
  measures: FaceMeasures;
  turned: boolean;
}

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

/** Find the face in a picture. Returns a message instead of a result when the picture cannot be used. */
async function analyse(source: Blob | string): Promise<{ canvas: HTMLCanvasElement; points: Point[]; result: Result } | { problem: string }> {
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
  const points = faces[0]!;
  const measures = measureFace(points, canvas.width, canvas.height);
  if (!measures) return { problem: "We could not measure this photo. Try another one." };
  return { canvas, points, result: { shape: classifyFace(measures), measures, turned: measures.turn > SHAPE_LIMITS.maxTurn } };
}

const LINES: [from: number, to: number][] = [
  [FACE_POINTS.top, FACE_POINTS.chin],
  [FACE_POINTS.foreheadLeft, FACE_POINTS.foreheadRight],
  [FACE_POINTS.cheekLeft, FACE_POINTS.cheekRight],
  [FACE_POINTS.jawLeft, FACE_POINTS.jawRight],
];

/** Draw the face, cut out of the photo with some room around it, with the four measured lines on it. */
function paint(target: HTMLCanvasElement, photo: HTMLCanvasElement, points: Point[]): void {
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
  const at = (p: Point) => [(p.x * photo.width - x) * zoom, (p.y * photo.height - y) * zoom] as const;
  const thick = Math.max(2.5, target.width / 200);
  ctx.lineWidth = thick;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#243DFF";
  ctx.fillStyle = "#ffffff";
  for (const [from, to] of LINES) {
    const a = at(points[from]!);
    const b = at(points[to]!);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    for (const [px, py] of [a, b]) {
      ctx.beginPath();
      ctx.arc(px, py, thick * 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

export function FaceShapeDetector() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef(0);

  async function pick(file: File | undefined) {
    if (!file) return;
    const mine = (run.current += 1);
    setPhase("loading");
    setMessage("");
    setResult(null);
    try {
      const out = await analyse(file);
      if (mine !== run.current) return;
      if ("problem" in out) {
        setPhase("error");
        setMessage(out.problem);
        return;
      }
      setResult(out.result);
      setPhase("done");
      // The canvas is in the page only once the result is shown.
      requestAnimationFrame(() => canvas.current && paint(canvas.current, out.canvas, out.points));
    } catch {
      if (mine !== run.current) return;
      setPhase("error");
      setMessage("The face tool could not start. Check your connection and try again. If you use an ad blocker, allow this page.");
    }
  }

  const info = result ? faceShapeInfo[result.shape] : null;
  const button = "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-base font-medium transition-colors";

  return (
    <div>
      {phase !== "done" ? (
        <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-line bg-surface px-5 py-10 text-center">
          {phase === "loading" ? (
            <>
              <Loader2 className="size-8 animate-spin text-primary-500" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-ink">Finding your face shape…</p>
              <p className="mt-1 text-sm text-muted">The first time takes a little longer, while the tool loads.</p>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold text-ink">Add a photo of your face</p>
              <p className="mt-1 max-w-md text-[15px] text-muted">Look straight at the camera, with your hair off your face if you can. No glasses, hat or strong shadow.</p>
              <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
                <label className={cn(button, "bg-primary-500 text-white hover:bg-primary-600")}>
                  <Camera className="size-5" aria-hidden="true" />
                  Take a selfie
                  <input type="file" accept="image/*" capture="user" className="sr-only" onChange={(event) => void pick(event.target.files?.[0])} />
                </label>
                <label className={cn(button, "border border-line bg-white text-ink hover:bg-primary-50/60")}>
                  <ImagePlus className="size-5" aria-hidden="true" />
                  Choose a photo
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => void pick(event.target.files?.[0])} />
                </label>
              </div>
            </>
          )}
        </div>
      ) : null}

      {phase === "error" && message ? (
        <p role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
          {message}
        </p>
      ) : null}

      {phase === "done" && result && info ? (
        <div aria-live="polite" className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div>
            <canvas ref={canvas} role="img" aria-label="Your photo with the four measured lines drawn on it" className="max-h-[32rem] w-full rounded-2xl border border-line bg-surface object-contain" />
            <button
              type="button"
              onClick={() => {
                run.current += 1;
                setPhase("idle");
                setResult(null);
              }}
              className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try another photo
            </button>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary-500">Your face shape</p>
            <p className="mt-1 text-4xl font-semibold tracking-tight text-ink">{info.name}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">{info.summary}</p>

            {result.turned ? (
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Your head looks turned to one side, so this result may be off. Try a photo looking straight at the camera.
              </p>
            ) : null}

            <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[
                ["Forehead", percent(result.measures.foreheadRatio)],
                ["Cheekbones", "100%"],
                ["Jaw", percent(result.measures.jawRatio)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-surface p-3">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-0.5 text-xl font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-muted">
              Widths compared with your cheekbones. Your face is {result.measures.lengthRatio.toFixed(2)} times as long as it is wide at the cheekbones
              (measured from the upper forehead, not the hairline).
            </p>

            <h3 className="mt-6 text-lg font-semibold text-ink">Glasses that usually suit {/^[aeiou]/i.test(info.name) ? "an" : "a"} {info.name.toLowerCase()} face</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {info.glasses.map((style) => (
                <li key={style} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink">
                  {style}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">
              <strong className="text-ink">Usually less flattering:</strong> {info.avoid}
            </p>
          </div>
        </div>
      ) : null}

      <p className="mt-5 flex items-start gap-2 text-sm text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
        <span>Your photo stays on your device. It is measured in your browser and is never uploaded to us or saved.</span>
      </p>
    </div>
  );
}
