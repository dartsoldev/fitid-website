import Image from "next/image";
import { Plus, Sparkles } from "lucide-react";

/**
 * Hero picture: the shopper's photo + the outfit = the try-on.
 *
 * The large picture is a real result from our own AI server, made with the same
 * settings visitors get. The woman in the photo does not exist (an AI photo), so no
 * real person's picture is used, and the caption says so.
 *
 * It switches between two dresses: a light sweeps down and the second dress appears
 * behind it, while the outfit card changes with it. All pure CSS and SVG (globals.css,
 * "hl-"), and it stands still for visitors who prefer reduced motion. The first dress
 * is always the bottom layer, so the picture is complete before anything moves.
 */
const W = 576;
const H = 842;

export function HeroVisual() {
  return (
    <figure className="mx-auto w-full max-w-md sm:max-w-xl lg:max-w-none">
      <div className="hl-stage grid grid-cols-[34fr_14fr_66fr] items-center">
        <div className="grid gap-2 sm:gap-3">
          <InputCard label="Your photo">
            <Image src="/hero/shopper.webp" alt="A shopper's own photo: a woman in a white top and trousers at home" fill sizes="(min-width: 1024px) 190px, 30vw" className="object-cover object-top" />
          </InputCard>
          <span className="mx-auto grid size-6 place-items-center text-muted" aria-hidden="true">
            <Plus className="size-5" strokeWidth={1.75} />
          </span>
          <InputCard label="Any outfit">
            <Image src="/garments/women-emerald-wrap-dress.jpg" alt="Product photo of an emerald wrap dress" fill sizes="(min-width: 1024px) 190px, 30vw" className="object-cover" />
            <Image src="/garments/women-floral-dress.jpg" alt="" fill sizes="(min-width: 1024px) 190px, 30vw" className="hl-garment object-cover" />
          </InputCard>
        </div>

        <Connector />

        <div>
          <div className="relative aspect-[576/842] overflow-hidden rounded-2xl bg-surface shadow-float ring-1 ring-ink/5 sm:rounded-3xl">
            <Image
              src="/hero/look-emerald.webp"
              alt="The try-on: the same woman in the same room, now wearing the emerald wrap dress"
              width={W}
              height={H}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 360px, 58vw"
              className="size-full object-cover"
            />
            <Image src="/hero/look-floral.webp" alt="" width={W} height={H} sizes="(min-width: 1024px) 360px, 58vw" className="hl-look absolute inset-0 size-full object-cover" />
            <span aria-hidden="true" className="hl-beam pointer-events-none absolute inset-x-0 top-0 h-full" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-card sm:bottom-4 sm:left-4 sm:text-sm">
              <Sparkles className="size-3.5 text-primary-500" aria-hidden="true" />
              Real Tryonclick result
            </span>
          </div>
          <p className="mt-2 text-sm font-medium text-ink sm:mt-3">The try-on</p>
        </div>
      </div>
      <figcaption className="mt-3 text-right text-xs text-muted">Made by our own AI. The shopper is an AI-generated person, not a customer.</figcaption>
    </figure>
  );
}

function InputCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface shadow-card ring-1 ring-ink/5 sm:rounded-2xl">{children}</div>
      <p className="mt-1.5 text-xs text-muted sm:mt-2 sm:text-sm">{label}</p>
    </div>
  );
}

/** The two photos flow along the lines into the arrow. */
function Connector() {
  return (
    <svg viewBox="0 0 80 400" className="h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
      <path className="hl-flow" d="M2 96 C30 96 40 130 40 168" fill="none" stroke="#aeb9ff" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 8" />
      <path className="hl-flow" d="M2 304 C30 304 40 270 40 232" fill="none" stroke="#aeb9ff" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 8" />
      <circle className="hl-ring" cx="40" cy="200" r="26" fill="none" stroke="#243dff" strokeWidth="2" />
      <circle cx="40" cy="200" r="26" fill="#111827" />
      <path d="M30 200h19M42 192l8 8-8 8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
