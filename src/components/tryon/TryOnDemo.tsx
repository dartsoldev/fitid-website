"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Camera, Download, Images, ImagePlus, Loader2, RefreshCw, ScanLine, Shirt, Sparkles, Sun, Timer, UserRound, X, Zap } from "lucide-react";
import {
  KEEP_DAYS,
  forgetEverything,
  forgetPersonPhoto,
  loadPersonPhoto,
  loadResult,
  rememberPhotoEnabled,
  savePersonPhoto,
  saveResult,
  setRememberPhoto,
  tryOnKey,
} from "@/lib/tryon/browser-store";
import {
  TRYON_AUTO,
  TRYON_CATEGORIES,
  TRYON_MAX_SIDE,
  TRYON_PHOTO_TYPES,
  type TryOnCategory,
  type TryOnPhotoType,
  type TryOnStatusResponse,
} from "@/lib/tryon/config";
import { SizeSummary } from "@/components/size/SizeSummary";
import { ShareButton } from "@/components/tryon/ShareButton";
import type { QuickCategory } from "@/lib/size/quick-size";
import { cn } from "@/lib/utils";

type Phase = "idle" | "uploading" | "processing" | "done" | "error";

interface Picked {
  blob: Blob;
  preview: string;
}

const POLL_MS = 1500;

type Auto = typeof TRYON_AUTO;
/** Which size to show large for each kind of garment. */
const SIZE_FOCUS: Record<string, QuickCategory | undefined> = { tops: "tops", bottoms: "bottoms", "one-pieces": "dresses" };
const AUTO_OPTION = { value: TRYON_AUTO, label: "Auto", hint: "We work it out from the garment photo" } as const;
const CATEGORY_OPTIONS = [AUTO_OPTION, ...TRYON_CATEGORIES] as const;
const PHOTO_TYPE_OPTIONS = [AUTO_OPTION, ...TRYON_PHOTO_TYPES] as const;
const GIVE_UP_MS = 6 * 60 * 1000;

/** Downscale in the browser so phone photos upload quickly and stay under request limits. */
async function prepare(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, TRYON_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no blob"))), "image/jpeg", 0.9));
}

export function TryOnDemo({
  garmentUrl,
  onResult,
}: {
  /** Store widget: the product image to try on. The garment picker is replaced by this image. */
  garmentUrl?: string;
  /** Called with each finished image (the store widget shows it on the product page). */
  onResult?: (image: Blob) => void;
} = {}) {
  const [person, setPerson] = useState<Picked | null>(null);
  const [garment, setGarment] = useState<Picked | null>(null);
  // "auto" lets the model server work these out, so shoppers are not asked.
  const [category, setCategory] = useState<TryOnCategory | Auto>(TRYON_AUTO);
  const [photoType, setPhotoType] = useState<TryOnPhotoType | Auto>(TRYON_AUTO);
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<{ url: string; seconds?: number; instant?: boolean; seenAs?: string; category?: TryOnCategory } | null>(null);
  const [remember, setRemember] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const run = useRef(0);

  // Cancel any in-flight polling when the component goes away.
  useEffect(() => () => void (run.current += 1), []);

  const busy = phase === "uploading" || phase === "processing";
  // The shopper's own choice wins; otherwise what the model detected for the last image.
  const chosenOrDetected = category !== TRYON_AUTO ? category : result?.category;

  // Bring back the visitor's own photo if they asked this browser to remember it.
  useEffect(() => {
    if (!rememberPhotoEnabled()) return;
    let cancelled = false;
    void loadPersonPhoto().then((blob) => {
      if (cancelled) return;
      setRemember(true);
      if (blob) setPerson((current) => current ?? { blob, preview: URL.createObjectURL(blob) });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function toggleRemember(next: boolean) {
    setRemember(next);
    setRememberPhoto(next);
    if (next && person) void savePersonPhoto(person.blob);
    if (!next) void forgetEverything();
  }

  function pickPerson(value: Picked | null) {
    setPerson(value);
    if (value && remember) void savePersonPhoto(value.blob);
    if (!value) void forgetPersonPhoto();
  }

  useEffect(() => {
    if (!busy) return;
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  const pick = useCallback(async (file: File | undefined, set: (value: Picked | null) => void) => {
    if (!file) return;
    try {
      const blob = await prepare(file);
      set({ blob, preview: URL.createObjectURL(blob) });
      setMessage("");
      setPhase((current) => (current === "error" ? "idle" : current));
    } catch {
      setPhase("error");
      setMessage("We could not open that image. Use a JPG, PNG or WebP photo.");
    }
  }, []);

  async function generate() {
    if (!person || !(garment || garmentUrl) || busy) return;
    const mine = (run.current += 1);
    setPhase("uploading");
    setElapsed(0);
    setMessage("");
    setResult(null);

    try {
      // Same photo, same garment, same options: show the image already made on this device.
      const garmentBlob = garment?.blob ?? new Blob([garmentUrl ?? ""]);
      const key = await tryOnKey(person.blob, garmentBlob, `${category}|${photoType}`);
      const saved = key ? await loadResult(key) : null;
      if (mine !== run.current) return;
      if (saved) {
        setResult({ url: URL.createObjectURL(saved.blob), seconds: saved.seconds, instant: true });
        setPhase("done");
        onResult?.(saved.blob);
        return;
      }

      const form = new FormData();
      form.append("person", person.blob, "person.jpg");
      if (garmentUrl) form.append("garmentUrl", garmentUrl);
      else if (garment) form.append("garment", garment.blob, "garment.jpg");
      form.append("category", category);
      form.append("photoType", photoType);

      const start = await fetch("/api/tryon", { method: "POST", body: form });
      const started = (await start.json().catch(() => ({}))) as { id?: string; remaining?: number; error?: string };
      if (!start.ok || !started.id) throw new Error(started.error ?? "The try-on could not be started. Please try again.");
      if (typeof started.remaining === "number") setRemaining(started.remaining);
      if (mine !== run.current) return;
      setPhase("processing");

      const deadline = Date.now() + GIVE_UP_MS;
      while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
        if (mine !== run.current) return;
        const poll = await fetch(`/api/tryon/${started.id}`, { cache: "no-store" }).catch(() => null);
        if (!poll || poll.status >= 500 || poll.status === 429) continue; // brief hiccup: keep waiting
        const status = (await poll.json().catch(() => ({}))) as Partial<TryOnStatusResponse> & { error?: string };
        if (!poll.ok) throw new Error(status.error ?? "The try-on could not be loaded.");
        if (status.status === "completed" && status.imageUrl) {
          // Keep a copy on this device so the same try-on is instant next time.
          const image = await fetch(status.imageUrl)
            .then((response) => (response.ok ? response.blob() : null))
            .catch(() => null);
          if (mine !== run.current) return;
          if (image && key) void saveResult(key, image, status.seconds);
          if (image) onResult?.(image);
          setResult({
            url: image ? URL.createObjectURL(image) : status.imageUrl,
            seconds: status.seconds,
            seenAs: category === TRYON_AUTO || photoType === TRYON_AUTO ? describe(status.category, status.photoType) : undefined,
            category: status.category,
          });
          setPhase("done");
          return;
        }
        if (status.status === "failed") throw new Error(status.error ?? "The try-on could not be generated.");
      }
      throw new Error("This is taking longer than expected. Please try again.");
    } catch (error) {
      if (mine !== run.current) return;
      setPhase("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  function reset() {
    run.current += 1;
    setPhase("idle");
    setResult(null);
    setMessage("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Dropzone
            step="1"
            title="Your photo"
            hint="Front-facing, good light, head to knees"
            icon={<UserRound className="size-6" />}
            guide
            picked={person}
            disabled={busy}
            onPick={(file) => pick(file, pickPerson)}
            onClear={() => pickPerson(null)}
          />
          {garmentUrl ? (
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-2 border-line bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- the store's own product image, any host */}
              <img src={garmentUrl} alt="The product you are trying on" referrerPolicy="no-referrer" className="size-full object-cover" />
              <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-ink shadow-card">This product</span>
            </div>
          ) : (
            <Dropzone
              step="2"
              title="Garment photo"
              hint="A product photo of the clothing"
              icon={<Shirt className="size-6" />}
              picked={garment}
              disabled={busy}
              onPick={(file) => pick(file, setGarment)}
              onClear={() => setGarment(null)}
            />
          )}
        </div>

        <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white px-4 py-3">
          <input
            type="checkbox"
            checked={remember}
            disabled={busy}
            onChange={(event) => toggleRemember(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-primary-500"
          />
          <span className="text-sm">
            <span className="font-semibold text-ink">Remember my photo on this device</span>
            <span className="mt-0.5 block text-muted">
              You won&apos;t need to add it again. The saved copy stays in this browser only, for {KEEP_DAYS} days. Untick
              to remove it.
            </span>
          </span>
        </label>

        <details className="group mt-3 rounded-xl border border-line bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden">
            <span>
              <span className="font-semibold text-ink">Garment type: </span>
              <span className="text-muted">
                {category === TRYON_AUTO && photoType === TRYON_AUTO ? "detected automatically" : "chosen by you"}
              </span>
            </span>
            <span className="shrink-0 font-medium text-primary-500 group-open:hidden">Change</span>
            <span className="hidden shrink-0 font-medium text-primary-500 group-open:inline">Hide</span>
          </summary>
          <div className="grid gap-5 border-t border-line p-4 sm:grid-cols-2">
            <Choice legend="What is it?" options={CATEGORY_OPTIONS} value={category} onChange={setCategory} disabled={busy} />
            <Choice legend="How is it shown?" options={PHOTO_TYPE_OPTIONS} value={photoType} onChange={setPhotoType} disabled={busy} />
          </div>
        </details>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={generate}
            disabled={!person || !(garment || garmentUrl) || busy}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600 disabled:pointer-events-none disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
            {busy ? "Generating…" : "Generate try-on"}
          </button>
          <p className="text-sm text-muted">
            {remaining !== null
              ? `${remaining} free ${remaining === 1 ? "try" : "tries"} left today.`
              : !person || !(garment || garmentUrl)
                ? garmentUrl
                  ? "Add your photo to continue."
                  : "Add both photos to continue."
                : "Takes about 20 seconds. The first one can take a minute."}
          </p>
        </div>

        {phase === "error" && message ? (
          <p role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
            {message}
          </p>
        ) : null}
      </div>

      <div className="lg:col-span-5">
        {/* The size is known at once; the image below takes a few seconds. */}
        <SizeSummary focus={SIZE_FOCUS[chosenOrDetected ?? ""]} quizHref="#quick-size" className="mb-3" />
        <div
          aria-live="polite"
          className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface"
        >
          {phase === "done" && result ? (
            // eslint-disable-next-line @next/next/no-img-element -- generated per request, served by our own API route
            <img src={result.url} alt="Generated try-on: the garment shown on your photo" className="size-full object-contain" />
          ) : busy ? (
            <div className="flex flex-col items-center gap-4 px-6 text-center">
              <span className="tryon-scan relative flex size-20 items-center justify-center rounded-2xl bg-primary-50 text-primary-500">
                <Shirt className="size-9" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-semibold text-ink">{phase === "uploading" ? "Sending your photos…" : "Fitting the garment…"}</p>
                <p className="mt-1 text-sm text-muted">
                  {elapsed}s{elapsed > 40 ? " · waking the model up, almost there" : ""}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 px-6 text-center text-muted">
              <Sparkles className="size-8 text-primary-300" aria-hidden="true" />
              <p className="text-sm">Your try-on image will appear here.</p>
            </div>
          )}
        </div>

        {phase === "done" && result ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <ShareButton
              imageUrl={result.url}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-500 px-4 text-[15px] font-medium text-white transition-colors hover:bg-primary-600"
            />
            <a
              href={result.url}
              download="tryonist-try-on.jpg"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface"
            >
              <Download className="size-4" aria-hidden="true" />
              Download
            </a>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center gap-2 rounded-lg px-4 text-[15px] font-medium text-ink hover:bg-surface"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try another
            </button>
            {result.instant ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                <Zap className="size-4 text-primary-500" aria-hidden="true" />
                Shown instantly. You tried this one before, so it did not use a free try.
              </span>
            ) : result.seconds ? (
              <span className="text-sm text-muted">Generated in {Math.round(result.seconds)}s</span>
            ) : null}
            {result.seenAs ? (
              <p className="basis-full text-sm text-muted">
                We treated the garment as {result.seenAs}. Not right? Open &ldquo;Garment type&rdquo; and choose it yourself.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Plain words for what the model decided, e.g. "a top worn by a person". */
function describe(category?: TryOnCategory, photoType?: TryOnPhotoType): string | undefined {
  if (!category || !photoType) return undefined;
  const what = { tops: "a top", bottoms: "a bottom", "one-pieces": "a full outfit" }[category];
  const how = photoType === "model" ? "worn by a person" : "shown on its own";
  return `${what} ${how}`;
}

function Dropzone({
  step,
  title,
  hint,
  icon,
  picked,
  disabled,
  guide = false,
  onPick,
  onClear,
}: {
  step: string;
  title: string;
  hint: string;
  icon: React.ReactNode;
  picked: Picked | null;
  disabled: boolean;
  /** Show the short photo tips (with camera and gallery buttons) before the first pick. */
  guide?: boolean;
  onPick: (file: File | undefined) => void;
  onClear: () => void;
}) {
  const id = useId();
  const [over, setOver] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);

  return (
    <div className="relative">
      <label
        htmlFor={id}
        onClick={(event) => {
          // First pick of your own photo: show the tips instead of jumping straight to the file picker.
          if (!guide || picked || !sheet.current) return;
          event.preventDefault();
          sheet.current.showModal();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          if (!disabled) onPick(event.dataTransfer.files[0]);
        }}
        className={cn(
          "group relative flex aspect-[3/4] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-white text-center transition-colors",
          over ? "border-primary-500 bg-primary-50" : "border-line hover:border-primary-300 hover:bg-primary-50/40",
          picked && "border-solid",
          disabled && "pointer-events-none opacity-70",
        )}
      >
        {picked ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview
          <img src={picked.preview} alt={`${title} preview`} className="size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 px-3 sm:gap-3 sm:px-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary-500 sm:size-12" aria-hidden="true">
              {icon}
            </span>
            <span className="text-sm font-semibold text-ink sm:text-[15px]">
              {step} · {title}
            </span>
            <span className="text-xs text-muted sm:text-sm">{hint}</span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-primary-500 sm:text-sm">
              <ImagePlus className="size-4 shrink-0" aria-hidden="true" />
              Choose a photo
            </span>
          </span>
        )}
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={(event) => {
            onPick(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      {picked && !disabled ? (
        <button
          type="button"
          onClick={onClear}
          aria-label={`Remove ${title.toLowerCase()}`}
          className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-white/95 text-ink shadow-card hover:bg-white"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
      {guide ? (
        <PhotoGuide
          ref={sheet}
          onPick={(file) => {
            sheet.current?.close();
            onPick(file);
          }}
        />
      ) : null}
    </div>
  );
}

const PHOTO_TIPS = [
  { icon: ScanLine, title: "Show your whole body", text: "Head to knees or lower. Stand straight and face the camera." },
  { icon: Timer, title: "Mirror or self-timer", text: "Face a mirror, or set the phone down and use the self-timer." },
  { icon: Sun, title: "Face the light", text: "Keep the window or lamp in front of you, not behind you." },
] as const;

/** Bottom sheet with three short photo tips and the two ways to add a photo. */
function PhotoGuide({ ref, onPick }: { ref: React.RefObject<HTMLDialogElement | null>; onPick: (file: File | undefined) => void }) {
  const titleId = useId();
  const cameraId = useId();
  const galleryId = useId();
  const action =
    "flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-base font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500";

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={(event) => {
        // A click on the dimmed area (the dialog element itself) closes the sheet.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-full rounded-t-3xl bg-white p-0 text-left shadow-float backdrop:bg-ink/50 sm:inset-0 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="p-6 pb-8 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h3 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
            For a good try-on photo
          </h3>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close photo tips"
            className="-mt-1 -mr-1 flex size-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-line">
          {PHOTO_TIPS.map((tip) => (
            <li key={tip.title} className="flex items-start gap-4 py-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500" aria-hidden="true">
                <tip.icon className="size-5" />
              </span>
              <span>
                <span className="block text-[15px] font-semibold text-ink">{tip.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{tip.text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 grid gap-3">
          {/* On phones this opens the camera; on computers the browser falls back to the file picker. */}
          <label htmlFor={cameraId} className={cn(action, "bg-primary-500 text-white hover:bg-primary-600 pointer-fine:hidden")}>
            <Camera className="size-5" aria-hidden="true" />
            Open the camera
            <input
              id={cameraId}
              type="file"
              accept="image/*"
              capture="user"
              className="sr-only"
              onChange={(event) => {
                onPick(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
          <label
            htmlFor={galleryId}
            className={cn(action, "border border-line bg-white text-ink hover:bg-surface pointer-fine:border-transparent pointer-fine:bg-primary-500 pointer-fine:text-white pointer-fine:hover:bg-primary-600")}
          >
            <Images className="size-5" aria-hidden="true" />
            <span className="pointer-fine:hidden">From my gallery</span>
            <span className="hidden pointer-fine:inline">Choose a photo</span>
            <input
              id={galleryId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                onPick(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="mt-4 text-center text-xs text-muted">Your photo is used only to make your try-on.</p>
      </div>
    </dialog>
  );
}

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
  disabled,
}: {
  legend: string;
  options: readonly { value: T; label: string; hint: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
}) {
  const name = useId();
  const active = options.find((option) => option.value === value);
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center rounded-lg border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-500",
              option.value === value ? "border-primary-500 bg-primary-500 text-white" : "border-line bg-white text-ink hover:border-primary-300",
            )}
          >
            <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">{active?.hint}</p>
    </fieldset>
  );
}
