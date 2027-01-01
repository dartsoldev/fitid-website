import { ArrowRight, Check } from "lucide-react";
import { routes } from "@/constants/routes";
import { TRYON_FREE_GUEST } from "@/lib/tryon/config";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

/** Every line must stay true to how the product works today. */
const points = ["One ordinary photo of you is enough", "Any product picture, from any store", `First ${TRYON_FREE_GUEST} try-ons free, no account`];

/**
 * One real result, shown as a before/after slider. The man is a free stock photo (Pexels 8217535),
 * the jacket is our own product picture, and the "after" was made by our model server.
 */
export function BeforeAfterSection() {
  return (
    <section aria-labelledby="before-after-title" className="reveal bg-surface py-16 sm:py-20 lg:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="mx-auto w-full max-w-sm lg:order-2 lg:max-w-[26rem]">
          <BeforeAfterSlider
            before="/tryons/m1-before-large.webp"
            after="/tryons/m1-after-large.webp"
            beforeAlt="Before: a man in a white T-shirt and black jeans"
            afterAlt="After: the same man, now wearing a denim jacket"
          />
          <p className="mt-3 text-center text-xs text-muted">Drag the line. Stock photo, not a customer. Result made by Tryonclick.</p>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-primary-500">Before and after</p>
          <h2 id="before-after-title" className="text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            Same photo. New outfit.
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">See how it looks on you before you pay for it.</p>
          <ul className="mt-7 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-base text-ink">
                <Check className="size-4 shrink-0 text-primary-500" aria-hidden="true" strokeWidth={2.5} />
                {point}
              </li>
            ))}
          </ul>
          <Button href={routes.tryOn} size="lg" className="mt-8" icon={<ArrowRight className="size-4" />}>
            Try it free
          </Button>
        </div>
      </Container>
    </section>
  );
}
