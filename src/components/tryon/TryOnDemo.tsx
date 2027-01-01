"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Camera, Check, Download, Plus, Images, ImagePlus, Loader2, RefreshCw, ScanLine, Shirt, Sparkles, Sun, Timer, UserRound, X, Zap } from "lucide-react";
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
import { TryOnWaiting } from "@/components/tryon/TryOnWaiting";
import type { QuickCategory } from "@/lib/size/quick-size";
import type { StoreChart } from "@/lib/size/store-chart";
import { knownGarment } from "@/constants/garments";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { EARLY_REST_MS, pollDelay } from "@/lib/tryon/early-rules";
import { track } from "@/lib/tracking/client";
import { warmUpTryOn } from "@/lib/tryon/warm";
import { openSignUp, pauseSignUpInvite } from "@/lib/users/sign-up-popup";
import { cn } from "@/lib/utils";

type Phase = "idle" | "uploading" | "processing" | "done" | "error";

interface Picked {
  blob: Blob;
  preview: string;
}

/** Sending the photos and starting the picture: after this long the connection is not going to make it. */
const SEND_TIMEOUT_MS = 100_000;

/** How long a visitor may look at their free picture before we suggest an account. */
const SUGGEST_ACCOUNT_AFTER_MS = 6000;

const NO_GARMENTS: readonly string[] = [];

/** A garment as it is sent: a link, or the shopper's own picture of it. */
interface GarmentOf {
  url?: string;
  blob?: Blob;
}

interface JobResult {
  image: Blob | null;
  imageUrl: string;
  seconds?: number;
  category?: TryOnCategory;
  photoType?: TryOnPhotoType;
  extrasToken?: string;
  /** Free picture made without an account: it carries the tryonclick.com badge. */
  watermark?: boolean;
}

/** "/api/tryon/<id>/image" -> "<id>", for the share link. */
function jobIdFrom(imageUrl: string): string | undefined {
  return /^\/api\/tryon\/([A-Za-z0-9_-]{8,80})\/image$/.exec(imageUrl)?.[1];
}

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
  const encode = (type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  // WebP is less than half the size of JPEG. Browsers that cannot write it (Safari) hand back a PNG instead.
  const webp = await encode("image/webp", 0.85);
  const blob = webp?.type === "image/webp" ? webp : await encode("image/jpeg", 0.88);
  if (!blob) throw new Error("no blob");
  return blob;
}

export function TryOnDemo({
  garmentUrl,
  moreGarments = NO_GARMENTS,
  outfitGarments = NO_GARMENTS,
  storeChart,
  storeToken,
  storeVisit,
  onResult,
  onUseOwnGarment,
  startEarly = false,
}: {
  /** Store widget: the product image to try on. The garment picker is replaced by this image. */
  garmentUrl?: string;
  /** Store widget: the same product in other colours. They are made in the background after the first try-on. */
  moreGarments?: readonly string[];
  /** Store widget: products that go with this one. After a try-on, one tap adds them to the same picture. */
  outfitGarments?: readonly string[];
  /** Store widget: the store's own size chart for this product. */
  storeChart?: StoreChart | null;
  /** Store widget: proof that this window was opened through a store's key (counts usage for the store). */
  storeToken?: string;
  /** Store widget: the shopper's random id and the product page, so the store can see sales after a try-on. */
  storeVisit?: { visitor: string; page: string | null };
  /** Called with each finished image (the store widget shows it on the product page). */
  onResult?: (image: Blob, jobId?: string) => void;
  /** Home page: a cross on the chosen garment that switches to uploading your own garment photo. */
  onUseOwnGarment?: () => void;
  /**
   * Our own pages: start the picture while the shopper is still looking (lib/tryon/early-rules.ts).
   * Off inside stores, where the photo is only sent when the button is pressed.
   */
  startEarly?: boolean;
} = {}) {
  const [person, setPerson] = useState<Picked | null>(null);
  const [garment, setGarment] = useState<Picked | null>(null);
  // "auto" lets the model server work these out, so shoppers are not asked.
  const [category, setCategory] = useState<TryOnCategory | Auto>(TRYON_AUTO);
  const [photoType, setPhotoType] = useState<TryOnPhotoType | Auto>(TRYON_AUTO);
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [elapsed, setElapsed] = useState(0);
  /** `elapsed` when the photos had arrived, so the waiting text can tell sending from making. */
  const [sentAfter, setSentAfter] = useState(0);
  const [result, setResult] = useState<{
    url: string;
    blob?: Blob;
    seconds?: number;
    instant?: boolean;
    seenAs?: string;
    category?: TryOnCategory;
    /** The try-on's id, for a share link. Missing for pictures shown from this device's copy. */
    jobId?: string;
    watermark?: boolean;
  } | null>(null);
  // Full outfit (demo page): the picture so far, which the next piece is added to.
  const [look, setLook] = useState<{ blob: Blob; url: string } | null>(null);
  const [remember, setRemember] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  // Signed-in shoppers: credits left after a try-on that was paid with one.
  const [credits, setCredits] = useState<number | null>(null);
  // Why the last try-on could not start, when the page can help ("sign_in", "no_credits").
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const run = useRef(0);
  // Store widget: which colour is shown, which ones already have a picture, and which is being made.
  const [activeUrl, setActiveUrl] = useState(garmentUrl);
  const [ready, setReady] = useState<ReadonlySet<string>>(new Set());
  const [making, setMaking] = useState<string | null>(null);
  const extrasRun = useRef(0);
  const colours = useMemo(() => (garmentUrl && moreGarments.length > 0 ? [garmentUrl, ...moreGarments] : NO_GARMENTS), [garmentUrl, moreGarments]);
  // Home page: another garment was picked. Keep the shopper's photo, clear the old picture.
  const [shownFor, setShownFor] = useState(garmentUrl);
  // The shopper added a photo or picked a garment on this visit. Until then nothing is sent early,
  // so a remembered photo never leaves the device just because the page was opened.
  const [chose, setChose] = useState(false);
  const early = useRef<{ key: string; ticket: Promise<string | null> } | null>(null);
  if (garmentUrl !== shownFor) {
    setShownFor(garmentUrl);
    setChose(true);
    setActiveUrl(garmentUrl);
    setPhase("idle");
    setResult(null);
    setLook(null);
    setMessage("");
  }
  useEffect(() => {
    // Work still running for the old garment must not show up for the new one.
    run.current += 1;
    extrasRun.current += 1;
  }, [garmentUrl]);
  const grid = useRef<HTMLDivElement>(null);

  // Cancel any in-flight polling when the component goes away.
  useEffect(
    () => () => {
      run.current += 1;
      extrasRun.current += 1;
    },
    [],
  );

  // Mark the colours that already have a picture on this device for the current photo.
  useEffect(() => {
    if (colours.length === 0) return;
    let cancelled = false;
    extrasRun.current += 1; // a new photo or setting makes any background work out of date
    void (async () => {
      const found = new Set<string>();
      if (person) {
        for (const url of colours) {
          const key = await pictureKey(person.blob, { url }, category, photoType);
          if (key && (await loadResult(key))) found.add(url);
        }
      }
      if (!cancelled) {
        setReady(found);
        setMaking(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [person, category, photoType, colours]);

  const busy = phase === "uploading" || phase === "processing";
  // The shopper's own choice wins; otherwise what the model detected for the last image.
  const chosenOrDetected = category !== TRYON_AUTO ? category : (result?.category ?? knownGarment(activeUrl ?? garmentUrl)?.category);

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
    warmUpTryOn();
    try {
      const blob = await prepare(file);
      set({ blob, preview: URL.createObjectURL(blob) });
      setChose(true);
      setMessage("");
      setPhase((current) => (current === "error" ? "idle" : current));
    } catch {
      setPhase("error");
      setMessage("We could not open that image. Use a JPG, PNG or WebP photo.");
    }
  }, []);

  // Start the picture quietly once the shopper rests on a photo and a garment. Pressing Generate
  // then only has to hand in the ticket. Any problem here is ignored: the button works without it.
  const restingUrl = activeUrl ?? garmentUrl;
  useEffect(() => {
    if (!startEarly || storeToken || !chose || phase !== "idle" || look || !person || !(garment || restingUrl)) return;
    const garmentOf: GarmentOf = restingUrl ? { url: restingUrl } : { blob: garment!.blob };
    const timer = setTimeout(async () => {
      const key = await pictureKey(person.blob, garmentOf, category, photoType);
      if (!key || early.current?.key === key || (await loadResult(key))) return;
      const ask = async (): Promise<string | null> => {
        const may = await fetch("/api/tryon?early=check", { method: "POST" });
        if (!may.ok || !((await may.json()) as { ok?: boolean }).ok) return null;
        const reply = await fetch("/api/tryon?early=start", {
          method: "POST",
          body: tryOnForm(person.blob, garmentOf, category, photoType),
          signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
        });
        return reply.ok ? (((await reply.json()) as { ticket?: string | null }).ticket ?? null) : null;
      };
      early.current = { key, ticket: ask().catch(() => null) };
    }, EARLY_REST_MS);
    return () => clearTimeout(timer);
  }, [startEarly, storeToken, chose, phase, look, person, garment, restingUrl, category, photoType]);

  /** Start one try-on on the server and wait for its image. Returns null when it is no longer wanted. */
  async function runJob(
    personBlob: Blob,
    garmentOf: GarmentOf,
    stillWanted: () => boolean,
    options: { extrasToken?: string; earlyTicket?: string | null; onStarted?: (remaining?: number, credits?: number) => void } = {},
  ): Promise<JobResult | null> {
    const send = (body: FormData) =>
      fetch("/api/tryon", { method: "POST", body, signal: AbortSignal.timeout(SEND_TIMEOUT_MS) }).catch(() => {
        throw new Error("Your photo did not reach us. Please check your internet connection and try again.");
      });
    const read = async (response: Response) =>
      (await response.json().catch(() => ({}))) as {
        id?: string;
        remaining?: number;
        credits?: number;
        extrasToken?: string;
        watermark?: boolean;
        error?: string;
        code?: string;
      };

    let start: Response | null = null;
    let started: Awaited<ReturnType<typeof read>> = {};
    if (options.earlyTicket) {
      const form = new FormData();
      form.append("earlyTicket", options.earlyTicket);
      start = await send(form);
      started = await read(start);
      if (started.code === "early_gone") start = null; // too old or already used: make it the normal way
    }
    const wasEarly = start !== null;
    if (!start) {
      const form = tryOnForm(personBlob, garmentOf, category, photoType);
      if (options.extrasToken) form.append("extrasToken", options.extrasToken);
      else if (storeToken) {
        form.append("storeToken", storeToken);
        if (storeVisit) {
          form.append("storeVisitor", storeVisit.visitor);
          if (storeVisit.page) form.append("storePage", storeVisit.page);
        }
      }
      start = await send(form);
      started = await read(start);
    }
    if (!start.ok || !started.id) {
      throw Object.assign(new Error(started.error ?? "The try-on could not be started. Please try again."), { code: started.code });
    }
    if (!stillWanted()) return null;
    options.onStarted?.(started.remaining, started.credits);

    const asked = Date.now();
    while (Date.now() < asked + GIVE_UP_MS) {
      // A picture started early may be ready already, so the first question is asked at once.
      await new Promise((resolve) => setTimeout(resolve, wasEarly ? (Date.now() - asked < 300 ? 0 : 400) : pollDelay(Date.now() - asked)));
      if (!stillWanted()) return null;
      const poll = await fetch(`/api/tryon/${started.id}`, { cache: "no-store" }).catch(() => null);
      if (!poll || poll.status >= 500 || poll.status === 429) continue; // brief hiccup: keep waiting
      const status = (await poll.json().catch(() => ({}))) as Partial<TryOnStatusResponse> & { error?: string };
      if (!poll.ok) throw new Error(status.error ?? "The try-on could not be loaded.");
      if (status.status === "completed" && status.imageUrl) {
        const image = await fetch(status.imageUrl)
          .then((response) => (response.ok ? response.blob() : null))
          .catch(() => null);
        if (!stillWanted()) return null;
        return {
          image,
          imageUrl: status.imageUrl,
          seconds: status.seconds,
          category: status.category,
          photoType: status.photoType,
          extrasToken: started.extrasToken,
          watermark: started.watermark === true,
        };
      }
      if (status.status === "failed") throw new Error(status.error ?? "The try-on could not be generated.");
    }
    throw new Error("This is taking longer than expected. Please try again.");
  }

  /** Quietly make the other colours, one after another, so a tap on them is instant. */
  async function makeOtherColours(personBlob: Blob, extrasToken: string, doneUrl: string) {
    const mine = (extrasRun.current += 1);
    const wanted = () => mine === extrasRun.current;
    try {
      for (const url of colours) {
        if (url === doneUrl) continue;
        const key = await pictureKey(personBlob, { url }, category, photoType);
        if (!wanted()) return;
        if (!key) return; // nowhere to keep the picture
        if (!(await loadResult(key))) {
          setMaking(url);
          const job = await runJob(personBlob, { url }, wanted, { extrasToken });
          if (!job || !wanted()) return;
          if (!job.image) continue;
          await saveResult(key, job.image, job.seconds);
        }
        if (!wanted()) return;
        setReady((current) => new Set(current).add(url));
      }
    } catch {
      /* background work: a failure only means that colour is made when it is tapped */
    } finally {
      if (wanted()) setMaking(null);
    }
  }

  /**
   * Make a try-on. `colour` is a product image link (store widget). `onto` is an earlier
   * result to add this piece to, which is how a full outfit is built one piece at a time.
   */
  async function generate(colour?: string, onto?: Blob) {
    const url = colour ?? activeUrl ?? garmentUrl;
    if (!person || !(garment || url) || busy) return;
    const mine = (run.current += 1);
    const layered = Boolean(onto ?? look);
    const personBlob = onto ?? look?.blob ?? person.blob;
    setPhase("uploading");
    // Phones: the picture is made in place of the shopper's photo, which may be scrolled away.
    if (window.matchMedia("(max-width: 1023px)").matches) grid.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setElapsed(0);
    setSentAfter(0);
    setMessage("");
    setErrorCode(null);
    setResult(null);

    const startedAt = Date.now();
    let usedGuestTry = false;

    try {
      // Same photo, same garment, same options: show the image already made on this device.
      const garmentOf: GarmentOf = url ? { url } : { blob: garment!.blob };
      const key = await pictureKey(personBlob, garmentOf, category, photoType);
      const saved = key ? await loadResult(key) : null;
      if (mine !== run.current) return;
      if (saved) {
        setResult({ url: URL.createObjectURL(saved.blob), blob: saved.blob, seconds: saved.seconds, instant: true });
        setPhase("done");
        setLook(null);
        onResult?.(saved.blob);
        return;
      }

      // A picture for this colour may be half made in the background: stop that and make it now.
      extrasRun.current += 1;
      setMaking(null);

      // Started while the shopper was looking? Its ticket may still be on its way: wait for it,
      // because the photos are already being sent with it.
      const waiting = !layered && key && early.current?.key === key ? early.current.ticket : null;
      const earlyTicket = waiting ? await waiting : null;
      early.current = null; // a ticket works once
      if (mine !== run.current) return;

      const job = await runJob(personBlob, garmentOf, () => mine === run.current, {
        earlyTicket,
        onStarted: (left, creditsLeft) => {
          track("try_on_started", { paid_with: typeof creditsLeft === "number" ? "credit" : "free" });
          if (typeof left === "number") setRemaining(left);
          setCredits(typeof creditsLeft === "number" ? creditsLeft : null);
          usedGuestTry = left === 0 && typeof creditsLeft !== "number" && !storeToken;
          setSentAfter(Math.round((Date.now() - startedAt) / 1000));
          setPhase("processing");
        },
      });
      if (!job) return;
      // Keep a copy on this device so the same try-on is instant next time.
      if (job.image && key) void saveResult(key, job.image, job.seconds);
      if (job.image) onResult?.(job.image, jobIdFrom(job.imageUrl));
      if (url && job.image && !layered) setReady((current) => new Set(current).add(url));
      setLook(null);
      setResult({
        url: job.image ? URL.createObjectURL(job.image) : job.imageUrl,
        blob: job.image ?? undefined,
        seconds: job.seconds,
        seenAs: !knownGarment(url) && (category === TRYON_AUTO || photoType === TRYON_AUTO) ? describe(job.category, job.photoType) : undefined,
        category: job.category,
        jobId: jobIdFrom(job.imageUrl),
        watermark: job.watermark,
      });
      setPhase("done");
      if (usedGuestTry) {
        setTimeout(() => {
          if (mine === run.current) openSignUp("after_try");
        }, SUGGEST_ACCOUNT_AFTER_MS);
      }
      if (url && job.extrasToken && colours.length > 1 && !layered) void makeOtherColours(personBlob, job.extrasToken, url);
    } catch (error) {
      if (mine !== run.current) return;
      setPhase("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      const code = (error as { code?: unknown })?.code;
      setErrorCode(typeof code === "string" ? code : null);
      if (code === "sign_in") openSignUp("limit");
    }
  }

  function reset() {
    run.current += 1;
    setPhase("idle");
    setResult(null);
    setLook(null);
    setMessage("");
  }

  // Phones show the picture in place of the shopper's photo once there is something to show.
  const resultInTile = busy || (phase === "done" && Boolean(result)) || Boolean(look);

  /** The picture, the waiting screen or the empty state. `small` is the half-width tile on phones. */
  function resultView(small: boolean) {
    if (phase === "done" && result) {
      return (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- generated per request, served by our own API route */}
          <img src={result.url} alt="Generated try-on: the garment shown on your photo" className="size-full object-contain" />
          {small ? (
            <span className="absolute bottom-2 left-2 rounded-full bg-primary-500 px-2.5 py-1 text-xs font-medium text-white shadow-card">Your try-on</span>
          ) : null}
        </>
      );
    }
    if (busy) {
      return (
        <TryOnWaiting
          photo={look?.url ?? person?.preview}
          // The garment is already shown next to the small tile.
          garment={small ? undefined : (activeUrl ?? garmentUrl ?? garment?.preview)}
          compact={small}
          sending={phase === "uploading"}
          seconds={elapsed}
          sentAfter={sentAfter}
        />
      );
    }
    if (look) {
      return (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- the shopper's own earlier result (local blob) */}
          <img src={look.url} alt="Your look so far" className="size-full object-contain" />
          <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-ink shadow-card">Your look so far</span>
        </>
      );
    }
    return (
      <div className="flex flex-col items-center gap-3 px-6 text-center text-muted">
        <Sparkles className="size-8 text-primary-300" aria-hidden="true" />
        <p className="text-sm">Your try-on image will appear here.</p>
      </div>
    );
  }

  /** Demo page: keep this picture and let the shopper pick one more piece to add to it. */
  function addPiece() {
    if (!result?.blob) return;
    run.current += 1;
    setLook({ blob: result.blob, url: result.url });
    setGarment(null);
    setPhase("idle");
    setResult(null);
    setMessage("");
  }

  return (
    // The first touch means a try-on is likely, so the AI server starts while the shopper chooses.
    <div
      onPointerDownCapture={() => {
        warmUpTryOn();
        pauseSignUpInvite();
      }}
      className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <div ref={grid} className="grid scroll-mt-20 grid-cols-2 gap-3 sm:gap-4">
          {/* Phones: once a try-on starts, the picture takes the place of the shopper's photo, next to the garment. */}
          {resultInTile ? (
            <div aria-live="polite" className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-primary-300 bg-surface lg:hidden">
              {resultView(true)}
            </div>
          ) : null}
          <div className={cn(resultInTile && "hidden lg:block")}>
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
          </div>
          {garmentUrl ? (
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-2 border-line bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- the store's own product image, any host */}
              <img src={activeUrl ?? garmentUrl} alt="The product you are trying on" referrerPolicy="no-referrer" className="size-full object-cover" />
              <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-ink shadow-card">
                {onUseOwnGarment ? "Chosen garment" : "This product"}
              </span>
              {onUseOwnGarment && !busy ? (
                <button
                  type="button"
                  onClick={onUseOwnGarment}
                  aria-label="Remove this garment and upload your own"
                  title="Use your own garment photo"
                  className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-white/95 text-ink shadow-card hover:bg-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : null}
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

        <SizeSummary compact focus={SIZE_FOCUS[chosenOrDetected ?? ""]} quizHref="#quick-size" storeChart={storeChart} className="mt-3 lg:hidden" />

        {colours.length > 1 ? (
          <div className="mt-3 rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-sm font-semibold text-ink">Other colors</p>
            <ul className="mt-2 flex flex-wrap gap-2.5">
              {colours.map((url, index) => {
                const active = url === (activeUrl ?? garmentUrl);
                return (
                  <li key={url}>
                    <button
                      type="button"
                      disabled={busy || !person}
                      aria-pressed={active}
                      aria-label={`Color ${index + 1}${ready.has(url) ? ", ready" : making === url ? ", being made" : ""}`}
                      onClick={() => {
                        setActiveUrl(url);
                        void generate(url);
                      }}
                      className={cn(
                        "relative block size-16 overflow-hidden rounded-lg border-2 bg-surface transition-colors disabled:opacity-60",
                        active ? "border-primary-500" : "border-line hover:border-primary-300",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- the store's own product image, any host */}
                      <img src={url} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                      {ready.has(url) ? (
                        <span className="absolute right-0.5 bottom-0.5 flex size-5 items-center justify-center rounded-full bg-success text-white">
                          <Check className="size-3.5" aria-hidden="true" />
                        </span>
                      ) : making === url ? (
                        <span className="absolute right-0.5 bottom-0.5 flex size-5 items-center justify-center rounded-full bg-white text-primary-500">
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-muted">
              {!person
                ? "Add your photo first."
                : making
                  ? "Getting the other colors ready for you…"
                  : "A tick means that color is ready and shows at once."}
            </p>
          </div>
        ) : null}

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
            onClick={() => generate()}
            disabled={!person || !(garment || garmentUrl) || busy}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary-500 px-6 text-base font-medium text-white transition-colors hover:bg-primary-600 disabled:pointer-events-none disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
            {busy ? "Generating…" : "Generate try-on"}
          </button>
          <p className="text-sm text-muted">
            {credits !== null
              ? `Paid with 1 credit. ${credits} ${credits === 1 ? "credit" : "credits"} left.`
              : remaining !== null
              ? storeToken
                ? `${remaining} free ${remaining === 1 ? "try" : "tries"} left today.`
                : remaining > 0
                  ? `Free try-on. ${remaining} more free without an account.`
                  : "That was your last free try-on."
              : look && !garment
                ? "Now add the next piece, for example trousers."
                : !person || !(garment || garmentUrl)
                ? garmentUrl
                  ? "Add your photo to continue."
                  : "Add both photos to continue."
                : look
                  ? "This piece will be added to your look."
                  : "Takes about 15 seconds. The first one can take a minute."}
          </p>
        </div>

        {startEarly && !storeToken && phase === "idle" ? (
          <p className="mt-3 text-xs text-muted">
            To save you time, we may send your photo and start the picture before you press the button. It uses no free try or credit until you do.{" "}
            <a href="/privacy" className="underline underline-offset-2 hover:text-ink">
              Privacy
            </a>
          </p>
        ) : null}

        {phase === "error" && message ? (
          <div role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
            <p>{message}</p>
            {errorCode === "sign_in" || errorCode === "no_credits" ? (
              // Inside a store's page (iframe), Google sign-in must open in its own tab.
              <a
                href={errorCode === "sign_in" ? "/sign-in?next=/try-on" : "/credits"}
                target={storeToken || garmentUrl ? "_blank" : undefined}
                rel="noopener"
                onClick={() => {
                  if (errorCode === "sign_in") track("sign_in_clicked", { from: "try_on_limit" });
                }}
                className="mt-2 inline-flex font-semibold text-primary-500 underline underline-offset-2"
              >
                {errorCode === "sign_in" ? `Sign in for ${SIGNUP_BONUS_CREDITS} free credits` : "Get more credits"}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="lg:col-span-5">
        {/* The size is known at once; the image below takes a few seconds. */}
        <SizeSummary focus={SIZE_FOCUS[chosenOrDetected ?? ""]} quizHref="#quick-size" storeChart={storeChart} className="mb-3 hidden lg:block" />
        <div
          aria-live="polite"
          className="relative hidden aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface lg:flex"
        >
          {resultView(false)}
        </div>

        {phase === "done" && result ? (
          <div className="flex flex-wrap items-center gap-3 lg:mt-4">
            <ShareButton
              imageUrl={result.url}
              // Inside a store's own page, the share link would send shoppers away from the store.
              jobId={storeToken ? undefined : result.jobId}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-500 px-4 text-[15px] font-medium text-white transition-colors hover:bg-primary-600"
            />
            <a
              href={result.url}
              download="tryonclick-try-on.jpg"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface"
            >
              <Download className="size-4" aria-hidden="true" />
              Download
            </a>
            {!garmentUrl && result.blob ? (
              <button
                type="button"
                onClick={addPiece}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add another piece
              </button>
            ) : null}
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center gap-2 rounded-lg px-4 text-[15px] font-medium text-ink hover:bg-surface"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              {garmentUrl ? "Start again" : "Try another"}
            </button>
            {result.instant ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                <Zap className="size-4 text-primary-500" aria-hidden="true" />
                Shown instantly. You tried this one before, so it did not use a free try.
              </span>
            ) : result.seconds ? (
              <span className="text-sm text-muted">Generated in {Math.round(result.seconds)}s</span>
            ) : null}
            {result.watermark ? (
              <p className="basis-full rounded-lg bg-primary-50 px-3 py-2 text-sm text-ink">
                Free pictures carry a small tryonclick.com mark.{" "}
                <a
                  href={`/sign-in?next=${encodeURIComponent(typeof window === "undefined" ? "/" : window.location.pathname)}`}
                  target={garmentUrl && !onUseOwnGarment ? "_blank" : undefined}
                  rel="noopener"
                  onClick={() => track("sign_in_clicked", { from: "watermark_note" })}
                  className="font-semibold text-primary-500 underline underline-offset-2"
                >
                  Sign in for clean pictures and {SIGNUP_BONUS_CREDITS} free credits
                </a>
              </p>
            ) : null}
            {result.seenAs ? (
              <p className="basis-full text-sm text-muted">
                We treated the garment as {result.seenAs}. Not right? Open &ldquo;Garment type&rdquo; and choose it yourself.
              </p>
            ) : null}
          </div>
        ) : null}

        {outfitGarments.length > 0 && garmentUrl ? (
          <div className="mt-4 rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-sm font-semibold text-ink">Wear it with</p>
            <ul className="mt-2 flex flex-wrap gap-2.5">
              {outfitGarments.map((url, index) => (
                <li key={url}>
                  <button
                    type="button"
                    disabled={busy || phase !== "done" || !result?.blob}
                    aria-label={`Add matching piece ${index + 1} to this picture`}
                    onClick={() => void generate(url, result?.blob)}
                    className="relative block size-16 overflow-hidden rounded-lg border-2 border-line bg-surface transition-colors hover:border-primary-300 disabled:opacity-60"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- the store's own product image, any host */}
                    <img src={url} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                    <span className="absolute right-0.5 bottom-0.5 flex size-5 items-center justify-center rounded-full bg-primary-500 text-white">
                      <Plus className="size-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">
              {phase === "done" && result?.blob ? "Tap a piece to add it to this picture. It uses one try." : "Make your try-on first, then add a matching piece."}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** The form the server reads. For our own garments we already know what they are, so the AI need not check. */
function tryOnForm(person: Blob, garmentOf: GarmentOf, category: string, photoType: string): FormData {
  const known = knownGarment(garmentOf.url);
  const form = new FormData();
  form.append("person", person, "person.jpg");
  if (garmentOf.url) form.append("garmentUrl", garmentOf.url);
  else if (garmentOf.blob) form.append("garment", garmentOf.blob, "garment.jpg");
  form.append("category", category === TRYON_AUTO && known ? known.category : category);
  form.append("photoType", photoType === TRYON_AUTO && known ? known.photoType : photoType);
  return form;
}

/** The same photo, garment and options always give the same key (also for pictures saved on this device). */
const pictureKey = (person: Blob, garmentOf: GarmentOf, category: string, photoType: string) =>
  tryOnKey(person, garmentOf.url ? new Blob([garmentOf.url]) : garmentOf.blob!, `${category}|${photoType}`);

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
