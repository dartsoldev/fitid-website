import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroVisual } from "./HeroVisual";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line bg-white">
      <div aria-hidden="true" className="bg-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <Container className="relative grid gap-12 pb-16 pt-14 sm:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-24 lg:pt-24">
        <div className="lg:col-span-6">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary-500" />
            AI virtual try-on and size guidance
          </p>
          <h1
            id="hero-title"
            className="text-[2.5rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
          >
            Try clothes online. Find your fit before you buy.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            FitID lets you visualize clothing on you with AI-powered virtual try-on and gives personalized size
            guidance from one reusable fit profile — so you can shop with fewer guesses and fewer returns.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button href={siteConfig.links.getApp} size="lg" icon={<ArrowRight className="size-4" />}>
              Get FitID
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              See how it works
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted">
            Try-ons are visualizations and size guidance is advisory. Physical fit can still vary.
          </p>
        </div>
        <div className="lg:col-span-6">
          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}
