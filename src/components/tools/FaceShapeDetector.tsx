"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { classifyFace, FACE_POINTS, faceShapeInfo, measureFace, SHAPE_LIMITS, type FaceMeasures, type FaceShape, type Point } from "@/lib/face/shape";
import { cn } from "@/lib/utils";
import { cropToFace, findFace } from "./face-tracker";

type Phase = "idle" | "loading" | "done" | "error";

interface Result {
  shape: FaceShape;
  measures: FaceMeasures;
  turned: boolean;
}

/** Find the face in a picture and its shape. Returns a message instead of a result when the picture cannot be used. */
async function analyse(source: Blob | string): Promise<{ canvas: HTMLCanvasElement; points: Point[]; result: Result } | { problem: string }> {
  const found = await findFace(source);
  if ("problem" in found) return found;
  const { canvas, points } = found;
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
  const { at } = cropToFace(target, photo, points);
  const ctx = target.getContext("2d")!;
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
  const shot = useRef<{ photo: HTMLCanvasElement; points: Point[] } | null>(null);
  const run = useRef(0);

  // The canvas is in the page only once the result is shown, so draw after that render.
  useEffect(() => {
    if (phase === "done" && canvas.current && shot.current) paint(canvas.current, shot.current.photo, shot.current.points);
  }, [phase, result]);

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
      shot.current = { photo: out.canvas, points: out.points };
      setResult(out.result);
      setPhase("done");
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
