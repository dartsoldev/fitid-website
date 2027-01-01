import Image from "next/image";
import { Sparkles } from "lucide-react";

/**
 * A row of real try-on results that slides sideways under the hero.
 *
 * Every "after" picture was made by our own model server on 1 Jan 2027 with the same settings
 * visitors get (see stock-people/run-tryon.mjs). The people are free stock photos from Pexels,
 * not customers, and the caption says so. No names, quotes or numbers go next to them.
 *
 * Photo credits (pexels.com/photo/<id>): m1 8217535, w1 37039698, m2 19805882, w2 10479439,
 * m3 6668809, w4 8423863, m4 26125921.
 *
 * The list is printed twice so the slide can loop; the second copy is hidden from screen readers.
 * Pure CSS ("rr-" in globals.css). It pauses on hover and stands still, scrollable by hand, for
 * visitors who prefer reduced motion.
 */
const results = [
  { key: "m1", garment: "men-denim-jacket", name: "Denim jacket", person: "a man in a white T-shirt" },
  { key: "w1", garment: "women-cream-knit", name: "Cream knit sweater", person: "a woman in a maroon blouse" },
  { key: "m2", garment: "men-grey-sweater", name: "Grey sweater", person: "a man in a check shirt" },
  { key: "w2", garment: "women-floral-dress", name: "Floral dress", person: "a woman in a white T-shirt and jeans" },
  { key: "m3", garment: "men-olive-overshirt", name: "Olive overshirt", person: "a young man in a white T-shirt" },
  { key: "w4", garment: "women-striped-tee", name: "Striped top", person: "a woman in a patterned shirt" },
  { key: "m4", garment: "men-charcoal-blazer", name: "Charcoal blazer", person: "a man in a navy T-shirt" },
] as const;

function Card({ item, hidden }: { item: (typeof results)[number]; hidden?: boolean }) {
  return (
    <li aria-hidden={hidden || undefined} className="mr-4 w-44 shrink-0 sm:mr-5 sm:w-56">
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-ink/5">
        <Image
          src={`/tryons/${item.key}-after.webp`}
          alt={hidden ? "" : `Try-on result: ${item.person}, now wearing the ${item.name.toLowerCase()}`}
          fill
          sizes="(min-width: 640px) 224px, 176px"
          className="object-cover"
        />
        <div className="absolute bottom-2 left-2 w-[30%] overflow-hidden rounded-lg bg-white shadow-card ring-2 ring-white">
          <div className="relative aspect-[2/3]">
            <Image src={`/tryons/${item.key}-before.webp`} alt={hidden ? "" : `Before: ${item.person}`} fill sizes="70px" className="object-cover" />
          </div>
          <p className="py-0.5 text-center text-[10px] font-semibold uppercase tracking-wide text-muted">Before</p>
        </div>
        <div className="absolute right-2 top-2 size-12 overflow-hidden rounded-lg bg-white shadow-card ring-2 ring-white sm:size-14">
          <Image src={`/garments/${item.garment}.jpg`} alt="" fill sizes="56px" className="object-cover" />
        </div>
      </div>
      <p className="mt-2 text-sm font-medium text-ink">{item.name}</p>
    </li>
  );
}

export function RealResultsSection() {
  return (
    <section aria-labelledby="real-results-title" className="border-b border-line bg-white py-10 sm:py-14">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-6 gap-y-2 px-4 sm:px-6 lg:px-8">
        <h2 id="real-results-title" className="text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Real results, made by our try-on
        </h2>
        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Sparkles className="size-4 text-primary-500" aria-hidden="true" />
          One photo and one product picture each. About 15 seconds.
        </p>
      </div>

      <div className="rr-strip mt-7 overflow-hidden">
        <ul className="rr-track flex w-max">
          {results.map((item) => (
            <Card key={item.key} item={item} />
          ))}
          {results.map((item) => (
            <Card key={`${item.key}-again`} item={item} hidden />
          ))}
        </ul>
      </div>

      <p className="mx-auto mt-5 max-w-7xl px-4 text-xs text-muted sm:px-6 lg:px-8">
        The people are free stock photos, not customers. Each result was made by Tryonclick with the same settings you get. The small square shows the
        product picture we used. Try-ons show how clothes may look; the real fit can still vary.
      </p>
    </section>
  );
}
