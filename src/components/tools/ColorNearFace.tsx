"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = [
  { name: "Aqua Splash", hex: "#85CED1" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#17181C" },
  { name: "Navy", hex: "#1F2D50" },
  { name: "Coral", hex: "#F28C78" },
  { name: "Beige", hex: "#D9C3A0" },
];

/**
 * Holds a color under your face, like fabric in a shop mirror. The photo is shown
 * from the browser's own memory: it is never uploaded.
 */
export function ColorNearFace() {
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [color, setColor] = useState(COLORS[0]!);
  const [error, setError] = useState("");

  // Free the picture's memory when it is replaced or the page closes.
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const choose = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose a photo.");
    setError("");
    setPhoto(URL.createObjectURL(file));
  };

  const clear = () => {
    setPhoto(null);
    if (input.current) input.current.value = "";
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-center">
      <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-white">
        <div className="relative aspect-square bg-surface">
          {photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local picture that never leaves the browser */}
              <img src={photo} alt="Your photo" onError={() => { clear(); setError("This photo could not be opened. Try a JPG or PNG."); }} className="size-full object-cover object-top" />
              <button type="button" onClick={clear} aria-label="Remove photo" className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink">
                <X className="size-5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button type="button" onClick={() => input.current?.click()} className="flex size-full flex-col items-center justify-center gap-3 px-6 text-center text-primary-500">
              <ImagePlus className="size-9" aria-hidden="true" />
              <span className="text-base font-semibold">Add a photo of your face</span>
              <span className="text-sm text-muted">It stays on your device. We do not upload it.</span>
            </button>
          )}
        </div>
        <div className="h-32 border-t border-line transition-colors" style={{ backgroundColor: color.hex }} aria-hidden="true" />
        <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Photo of your face" onChange={(event) => choose(event.target.files?.[0])} />
      </div>

      <div>
        <p className="text-sm font-semibold text-ink">Color under your face</p>
        <div role="group" aria-label="Color under your face" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {COLORS.map((option) => (
            <button
              key={option.name}
              type="button"
              aria-pressed={option.name === color.name}
              onClick={() => setColor(option)}
              className={cn(
                "flex h-12 items-center gap-2.5 rounded-lg border-2 bg-white px-3 text-left text-[15px] font-medium text-ink",
                option.name === color.name ? "border-primary-500" : "border-line hover:border-primary-300",
              )}
            >
              <span className="size-5 shrink-0 rounded-full border border-line" style={{ backgroundColor: option.hex }} aria-hidden="true" />
              {option.name}
            </button>
          ))}
        </div>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
          <li>Use a photo taken near a window, with no filter.</li>
          <li>Change between Aqua Splash and a color you already wear a lot.</li>
          <li>Look at your face, not at the color. If you see your eyes and skin first, it works.</li>
        </ul>
        <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">{error}</p>
      </div>
    </div>
  );
}
