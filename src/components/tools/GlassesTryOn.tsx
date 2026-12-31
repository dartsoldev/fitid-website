"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Download, ImagePlus, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { FRAME_STYLES, frameSize, frames, framesFor, placeGlasses, type FrameStyle, type GlassesPlace } from "@/lib/face/glasses";
import { classifyFace, faceShapeInfo, measureFace, SHAPE_LIMITS, type FaceShape } from "@/lib/face/shape";
import { cn } from "@/lib/utils";
import { cropToFace, findFace } from "./face-tracker";

type Phase = "idle" | "loading" | "done" | "error";
type LensKind = "clear" | "dark" | "brown" | "green";

const COLORS = [
  { key: "black", name: "Black", hex: "#16181d" },
  { key: "tortoise", name: "Tortoise", hex: "#6b4423" },
  { key: "gold", name: "Gold", hex: "#b08d3c" },
  { key: "silver", name: "Silver", hex: "#9aa3ad" },
  { key: "navy", name: "Navy", hex: "#1e2a5a" },
  { key: "red", name: "Red", hex: "#9b1c2e" },
] as const;

const LENSES: { key: LensKind; name: string; top: string; bottom: string }[] = [
  { key: "clear", name: "Clear", top: "rgba(255,255,255,0.14)", bottom: "rgba(255,255,255,0.04)" },
  { key: "dark", name: "Dark", top: "rgba(14,16,22,0.92)", bottom: "rgba(14,16,22,0.66)" },
  { key: "brown", name: "Brown", top: "rgba(84,50,22,0.88)", bottom: "rgba(120,78,40,0.5)" },
  { key: "green", name: "Green", top: "rgba(22,52,40,0.9)", bottom: "rgba(40,84,62,0.55)" },
];

interface Look {
  style: FrameStyle;
  color: string;
  lens: LensKind;
  /** The visitor's own adjustments: 1 is the measured size, 0 the measured height. */
  size: number;
  lift: number;
}

interface Shot {
  /** The face, cut out of the photo, without glasses. */
  base: HTMLCanvasElement;
  place: GlassesPlace;
}

/** One lens outline, centred on (0, 0), with +x pointing away from the nose. */
function lensPath(ctx: CanvasRenderingContext2D, style: FrameStyle, a: number, b: number): void {
  ctx.beginPath();
  if (style === "round" || style === "oval") {
    ctx.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
  } else if (style === "aviator") {
    ctx.moveTo(-0.95 * a, -0.55 * b);
    ctx.bezierCurveTo(-0.5 * a, -0.95 * b, 0.6 * a, -0.98 * b, a, -0.62 * b);
    ctx.bezierCurveTo(1.14 * a, 0.2 * b, 0.82 * a, b, 0.12 * a, b);
    ctx.bezierCurveTo(-0.62 * a, b, -1.1 * a, 0.25 * b, -0.95 * a, -0.55 * b);
  } else if (style === "cat-eye") {
    ctx.moveTo(-0.96 * a, -0.5 * b);
    ctx.bezierCurveTo(-0.45 * a, -0.95 * b, 0.55 * a, -0.95 * b, 1.16 * a, -1.12 * b);
    ctx.bezierCurveTo(1.08 * a, -0.1 * b, 0.9 * a, b, 0.2 * a, b);
    ctx.bezierCurveTo(-0.55 * a, b, -1.06 * a, 0.45 * b, -0.96 * a, -0.5 * b);
  } else {
    const r = Math.min(a, b) * (style === "rectangle" ? 0.3 : 0.36);
    ctx.moveTo(-a + r, -b);
    ctx.arcTo(a, -b, a, b, r);
    ctx.arcTo(a, b, -a, b, r * 1.25);
    ctx.arcTo(-a, b, -a, -b, r * 1.25);
    ctx.arcTo(-a, -b, a, -b, r);
  }
  ctx.closePath();
}

function drawGlasses(ctx: CanvasRenderingContext2D, place: GlassesPlace, look: Look): void {
  const { a, b, rim, offset, half } = frameSize(look.style, place, look.size);
  const lens = LENSES.find((item) => item.key === look.lens)!;
  const browline = look.style === "browline";
  const armY = look.style === "cat-eye" ? -0.72 * b : look.style === "aviator" ? -0.5 * b : -0.38 * b;

  ctx.save();
  // The middle of a lens sits a little below the middle of the eye.
  ctx.translate(place.x, place.y);
  ctx.rotate(place.angle);
  ctx.translate(0, (0.05 + look.lift) * half);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = look.color;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * offset, 0);
    ctx.scale(side, 1);

    const shade = ctx.createLinearGradient(0, -b, 0, b);
    shade.addColorStop(0, lens.top);
    shade.addColorStop(1, lens.bottom);
    lensPath(ctx, look.style, a, b);
    ctx.fillStyle = shade;
    ctx.fill();

    // A soft shadow under the rim, so the frame looks like it rests on the face.
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = rim * 1.4;
    ctx.shadowOffsetY = rim * 0.6;
    ctx.lineWidth = rim;
    ctx.stroke();
    ctx.shadowColor = "transparent";

    if (browline) {
      // The heavy top bar: the top third of the lens outline, drawn thick.
      ctx.save();
      ctx.beginPath();
      ctx.rect(-a * 1.3, -b * 1.4, a * 2.6, b * 0.95);
      ctx.clip();
      lensPath(ctx, look.style, a, b);
      ctx.lineWidth = rim * 3.4;
      ctx.stroke();
      ctx.restore();
    }

    // The end piece, from the lens out to the side of the face.
    const reach = half - offset;
    if (reach > a) {
      ctx.beginPath();
      ctx.moveTo(a * (look.style === "cat-eye" ? 1.05 : 0.98), armY);
      ctx.lineTo(reach, armY - 0.04 * b);
      ctx.lineWidth = browline ? rim * 3 : Math.max(rim, half * 0.022);
      ctx.stroke();
    }

    // A small glint on the lens.
    ctx.beginPath();
    ctx.moveTo(-0.45 * a, -0.42 * b);
    ctx.lineTo(-0.2 * a, -0.52 * b);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = Math.max(1, rim * 0.5);
    ctx.stroke();
    ctx.strokeStyle = look.color;
    ctx.restore();
  }

  // The bridge over the nose.
  const inner = offset - a;
  ctx.lineWidth = browline ? rim * 2.4 : Math.max(rim, half * 0.02);
  ctx.beginPath();
  ctx.moveTo(-inner, -0.22 * b);
  ctx.quadraticCurveTo(0, -0.5 * b, inner, -0.22 * b);
  ctx.stroke();
  if (look.style === "aviator") {
    ctx.beginPath();
    ctx.moveTo(-inner * 1.25, -0.72 * b);
    ctx.lineTo(inner * 1.25, -0.72 * b);
    ctx.stroke();
  }
  ctx.restore();
}

const article = (word: string) => (/^[aeiou]/i.test(word) ? "an" : "a");

export function GlassesTryOn() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [shape, setShape] = useState<FaceShape | null>(null);
  const [turned, setTurned] = useState(false);
  const [look, setLook] = useState<Look>({ style: "rectangle", color: COLORS[0].hex, lens: "clear", size: 1, lift: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const shot = useRef<Shot | null>(null);
  const run = useRef(0);

  // Redraw the face and the glasses whenever the look changes.
  useEffect(() => {
    const target = canvas.current;
    const current = shot.current;
    if (phase !== "done" || !target || !current) return;
    target.width = current.base.width;
    target.height = current.base.height;
    const ctx = target.getContext("2d")!;
    ctx.drawImage(current.base, 0, 0);
    drawGlasses(ctx, current.place, look);
  }, [phase, look]);

  async function pick(file: File | undefined) {
    if (!file) return;
    const mine = (run.current += 1);
    setPhase("loading");
    setMessage("");
    try {
      const found = await findFace(file);
      if (mine !== run.current) return;
      if ("problem" in found) {
        setPhase("error");
        setMessage(found.problem);
        return;
      }
      const base = document.createElement("canvas");
      const { at } = cropToFace(base, found.canvas, found.points);
      // Point places on the cut-out, as shares of its size, so the glasses are placed on it.
      const onBase = found.points.map((p) => {
        const [x, y] = at(p);
        return { x: x / base.width, y: y / base.height };
      });
      const place = placeGlasses(onBase, base.width, base.height);
      if (!place) {
        setPhase("error");
        setMessage("We could not find your eyes in this photo. Try another one, looking at the camera.");
        return;
      }
      const measures = measureFace(found.points, found.canvas.width, found.canvas.height);
      const found_shape = measures ? classifyFace(measures) : null;
      const suggested = found_shape ? framesFor(found_shape)[0] : undefined;
      shot.current = { base, place };
      setShape(found_shape);
      setTurned(Boolean(measures && measures.turn > SHAPE_LIMITS.maxTurn));
      setLook((old) => ({ ...old, style: suggested ?? old.style, size: 1, lift: 0 }));
      setPhase("done");
    } catch {
      if (mine !== run.current) return;
      setPhase("error");
      setMessage("The try-on could not start. Check your connection and try again. If you use an ad blocker, allow this page.");
    }
  }

  function save() {
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `glasses-try-on-${look.style}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/jpeg", 0.92);
  }

  const suits = shape ? framesFor(shape) : [];
  const button = "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-base font-medium transition-colors";
  const chip = "rounded-lg border px-3 py-2 text-sm font-medium transition-colors";

  return (
    <div>
      {phase !== "done" ? (
        <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-line bg-surface px-5 py-10 text-center">
          {phase === "loading" ? (
            <>
              <Loader2 className="size-8 animate-spin text-primary-500" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-ink">Putting the glasses on…</p>
              <p className="mt-1 text-sm text-muted">The first time takes a little longer, while the tool loads.</p>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold text-ink">Add a photo of your face</p>
              <p className="mt-1 max-w-md text-[15px] text-muted">Look straight at the camera, without glasses on, in good light.</p>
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

      {phase === "done" ? (
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div>
            <canvas
              ref={canvas}
              role="img"
              aria-label={`Your photo with ${frames[look.style].name.toLowerCase()} glasses drawn on it`}
              className="max-h-[34rem] w-full rounded-2xl border border-line bg-surface object-contain"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={save} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-500 px-4 text-[15px] font-medium text-white hover:bg-primary-600">
                <Download className="size-4" aria-hidden="true" />
                Save picture
              </button>
              <button
                type="button"
                onClick={() => {
                  run.current += 1;
                  shot.current = null;
                  setPhase("idle");
                }}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try another photo
              </button>
            </div>
          </div>

          <div>
            {shape ? (
              <p className="rounded-xl bg-primary-50/70 px-4 py-3 text-[15px] text-ink">
                Your face looks <strong>{faceShapeInfo[shape].name.toLowerCase()}</strong>. Frames marked <strong>Suits you</strong> usually flatter{" "}
                {article(faceShapeInfo[shape].name)} {faceShapeInfo[shape].name.toLowerCase()} face.
              </p>
            ) : null}
            {turned ? (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Your head looks turned to one side, so the glasses may sit a little off. A photo looking straight at the camera works best.
              </p>
            ) : null}

            <h3 className="mt-5 text-sm font-semibold text-ink">Frame style</h3>
            <div role="group" aria-label="Frame style" className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FRAME_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  aria-pressed={look.style === style}
                  onClick={() => setLook((old) => ({ ...old, style }))}
                  className={cn(chip, "text-left", look.style === style ? "border-primary-500 bg-primary-50 text-ink" : "border-line bg-white text-ink hover:bg-surface")}
                >
                  {frames[style].name}
                  {suits.includes(style) ? <span className="mt-0.5 block text-xs font-semibold text-primary-500">Suits you</span> : null}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">{frames[look.style].look}</p>

            <h3 className="mt-5 text-sm font-semibold text-ink">Frame color</h3>
            <div role="group" aria-label="Frame color" className="mt-2 flex flex-wrap gap-2">
              {COLORS.map((color) => (
                <button
                  key={color.key}
                  type="button"
                  aria-pressed={look.color === color.hex}
                  aria-label={color.name}
                  title={color.name}
                  onClick={() => setLook((old) => ({ ...old, color: color.hex }))}
                  className={cn("size-10 rounded-full border-2 p-0.5", look.color === color.hex ? "border-primary-500" : "border-transparent")}
                >
                  <span className="block size-full rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />
                </button>
              ))}
            </div>

            <h3 className="mt-5 text-sm font-semibold text-ink">Lenses</h3>
            <div role="group" aria-label="Lenses" className="mt-2 flex flex-wrap gap-2">
              {LENSES.map((lens) => (
                <button
                  key={lens.key}
                  type="button"
                  aria-pressed={look.lens === lens.key}
                  onClick={() => setLook((old) => ({ ...old, lens: lens.key }))}
                  className={cn(chip, look.lens === lens.key ? "border-primary-500 bg-primary-50 text-ink" : "border-line bg-white text-ink hover:bg-surface")}
                >
                  {lens.key === "clear" ? "Clear" : `${lens.name} sunglasses`}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-ink">
                Size
                <input
                  type="range"
                  min={0.8}
                  max={1.25}
                  step={0.01}
                  value={look.size}
                  onChange={(event) => setLook((old) => ({ ...old, size: Number(event.target.value) }))}
                  className="mt-2 block w-full accent-primary-500"
                />
              </label>
              <label className="block text-sm font-semibold text-ink">
                Higher or lower
                <input
                  type="range"
                  min={-0.2}
                  max={0.2}
                  step={0.01}
                  value={-look.lift}
                  onChange={(event) => setLook((old) => ({ ...old, lift: -Number(event.target.value) }))}
                  className="mt-2 block w-full accent-primary-500"
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}

      <p className="mt-5 flex items-start gap-2 text-sm text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
        <span>Your photo stays on your device. The glasses are drawn in your browser, and the photo is never uploaded to us or saved.</span>
      </p>
    </div>
  );
}
