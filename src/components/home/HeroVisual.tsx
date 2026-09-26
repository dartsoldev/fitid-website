import Image from "next/image";
import type { ReactNode } from "react";
import { Ruler, Shirt, Sparkles, UserRound } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Hero visual slot.
 *
 * When a real product screenshot is configured (NEXT_PUBLIC_HERO_SCREENSHOT)
 * it is rendered inside a device frame. Until then we show a clearly
 * illustrative composition of the FitID flow — not a fake screenshot.
 */
export function HeroVisual() {
  const screenshot = siteConfig.assets.heroScreenshot;

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="relative rounded-[1.75rem] border border-line bg-surface p-3 shadow-card sm:p-4">
        <div className="relative overflow-hidden rounded-[1.25rem] border border-line bg-white">
          {screenshot ? (
            <Image
              src={screenshot}
              alt="FitID app showing a virtual try-on result and size guidance"
              width={1080}
              height={1350}
              priority
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 28rem, 100vw"
              className="h-auto w-full"
            />
          ) : (
            <IllustrativeFlow />
          )}
        </div>
      </div>
    </div>
  );
}

function IllustrativeFlow() {
  return (
    <div className="grid gap-3 p-4 sm:p-5" aria-label="Illustration of the FitID flow: profile, garment, try-on, size guidance">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Illustrative preview</span>
        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-500">
          Product visuals coming soon
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Tile icon={<UserRound className="size-5" />} label="Your FitID" note="Measurements & photo" />
        <Tile icon={<Shirt className="size-5" />} label="Choose garment" note="From a supported store" />
      </div>

      <div className="relative overflow-hidden rounded-xl border border-primary-100 bg-primary-50/60 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Sparkles className="size-4 text-primary-500" aria-hidden="true" />
          Virtual try-on
        </div>
        <div className="mt-3 flex items-end gap-3">
          {/* Abstract figure + garment silhouette */}
          <svg viewBox="0 0 120 150" className="h-36 w-auto sm:h-44" aria-hidden="true" focusable="false">
            <circle cx="60" cy="22" r="14" fill="#CFD6FF" />
            <path d="M32 58c0-10 12-18 28-18s28 8 28 18v52H32z" fill="#E7EBFF" />
            <path d="M40 60h40l-4 44H44z" fill="#243DFF" opacity="0.9" />
            <rect x="40" y="108" width="16" height="36" rx="6" fill="#CFD6FF" />
            <rect x="64" y="108" width="16" height="36" rx="6" fill="#CFD6FF" />
          </svg>
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-4/5 rounded-full bg-primary-200/80" />
            <div className="h-2.5 w-3/5 rounded-full bg-primary-200/60" />
            <div className="h-2.5 w-2/3 rounded-full bg-primary-200/40" />
            <p className="pt-1 text-[11px] leading-snug text-muted">A visualization of how the garment may look — not a fitting.</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Ruler className="size-4 text-primary-500" aria-hidden="true" />
          Size guidance
        </div>
        <div className="mt-3 flex gap-2" aria-hidden="true">
          {["XS", "S", "M", "L", "XL"].map((size) => (
            <span
              key={size}
              className={`flex h-9 flex-1 items-center justify-center rounded-lg border text-xs font-semibold ${
                size === "M" ? "border-primary-500 bg-primary-500 text-white" : "border-line text-muted"
              }`}
            >
              {size}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted">Based on your measurements and the store&apos;s size chart.</p>
      </div>
    </div>
  );
}

function Tile({ icon, label, note }: { icon: ReactNode; label: string; note: string }) {
  return (
    <div className="rounded-xl border border-line p-3.5">
      <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-500" aria-hidden="true">
        {icon}
      </span>
      <p className="mt-2.5 text-sm font-semibold text-ink">{label}</p>
      <p className="text-[11px] text-muted">{note}</p>
    </div>
  );
}
