import type { CSSProperties } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { routes } from "@/constants/routes";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroVisual } from "./HeroVisual";

const delay = (seconds: number) => ({ "--rise-delay": `${seconds}s` }) as CSSProperties;

const assurances = [`${TRYON_FREE_PER_DAY} free try-ons a day`, "No account needed", "Works in your browser"];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line bg-white">
      {/* Background: soft brand wash + faint dot grid, both decorative */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 size-[640px] rounded-full bg-primary-100/70 blur-3xl" />
        <div className="absolute -left-48 top-40 size-[420px] rounded-full bg-primary-50 blur-3xl" />
        <div className="bg-dot-grid absolute inset-x-0 top-0 h-[520px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <Container className="relative grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-6">
          <p
            className="rise-in mb-5 inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white/80 px-3 py-1 text-xs font-medium text-primary-600 backdrop-blur"
            style={delay(0)}
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI virtual try-on and size guidance
          </p>
          <h1
            id="hero-title"
            className="rise-in text-[2.5rem] font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
            style={delay(0.08)}
          >
            See it on you.{" "}
            <span className="bg-gradient-to-r from-primary-500 to-primary-400 bg-clip-text text-transparent">Find your fit</span> before you buy.
          </h1>
          <p className="rise-in mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl" style={delay(0.16)}>
            Upload a photo, pick a garment, and FitID&apos;s AI shows it on you in about half a minute. Add your measurements once
            and get personalized size guidance from one reusable fit profile.
          </p>
          <div className="rise-in mt-8 flex flex-col gap-3 sm:flex-row sm:items-center" style={delay(0.24)}>
            <Button href={routes.tryOn} size="lg" icon={<ArrowRight className="size-4" />} className="shadow-float">
              Try it live
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              See how it works
            </Button>
          </div>
          <ul className="rise-in mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/80" style={delay(0.32)}>
            {assurances.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-primary-500" aria-hidden="true" strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
          <p className="rise-in mt-5 text-sm text-muted" style={delay(0.4)}>
            Try-ons are visualizations and size guidance is advisory. Physical fit can still vary.
          </p>
        </div>
        <div className="rise-in lg:col-span-6" style={delay(0.2)}>
          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}
