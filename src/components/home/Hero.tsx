import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Gift, ShieldCheck, Shirt, Sparkles, Timer } from "lucide-react";
import { routes } from "@/constants/routes";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroVisual } from "./HeroVisual";

const delay = (seconds: number) => ({ "--rise-delay": `${seconds}s` }) as CSSProperties;

const steps = [
  { icon: Camera, label: "Add your photo" },
  { icon: Shirt, label: "Pick a garment" },
  { icon: Sparkles, label: "See it on you" },
];

/** Every line here must stay true to how the demo really works. */
const promises = [
  {
    icon: ShieldCheck,
    title: "Your photos stay private",
    body: "Used only to make your try-on, then removed within 7 days.",
  },
  {
    icon: Gift,
    title: "Free to try",
    body: `${TRYON_FREE_PER_DAY} try-ons a day. No account, no card.`,
  },
  {
    icon: Timer,
    title: "Ready in under a minute",
    body: "Works in your phone or computer browser. Nothing to install.",
  },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line bg-white">
      {/* Background: soft brand wash + faint dot grid, both decorative */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 size-[640px] rounded-full bg-primary-100/70 blur-3xl" />
        <div className="absolute -left-48 top-40 size-[420px] rounded-full bg-primary-50 blur-3xl" />
        <div className="bg-dot-grid absolute inset-x-0 top-0 h-[520px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <Container className="relative grid gap-10 pb-14 pt-8 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-6">
          <p
            className="rise-in mb-4 inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white/80 px-3 py-1 text-xs font-medium text-primary-600 backdrop-blur"
            style={delay(0)}
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI virtual try-on and size guidance
          </p>
          <h1
            id="hero-title"
            className="rise-in text-[2.25rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
            style={delay(0.08)}
          >
            See it on you.{" "}
            <span className="bg-gradient-to-r from-primary-500 to-primary-400 bg-clip-text text-transparent">Find your fit</span>{" "}
            before you buy.
          </h1>
          <p className="rise-in mt-4 max-w-xl text-base leading-relaxed text-muted sm:mt-5 sm:text-xl" style={delay(0.16)}>
            Upload one photo, pick a garment, and Tryonist&apos;s AI shows it on you.
            <span className="hidden sm:inline"> Add your measurements once and get size guidance for every store.</span>
          </p>

          {/* The three steps, so a first-time visitor knows exactly what will happen */}
          <ol className="rise-in mt-6 grid grid-cols-3 gap-2 sm:max-w-md sm:gap-3" style={delay(0.2)}>
            {steps.map((step, index) => (
              <li
                key={step.label}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white/90 px-2 py-3 text-center"
              >
                <span className="relative grid size-9 place-items-center rounded-full bg-primary-50 text-primary-600">
                  <step.icon className="size-[18px]" aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 grid size-[18px] place-items-center rounded-full bg-primary text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                </span>
                <span className="text-xs font-medium leading-tight text-ink sm:text-sm">{step.label}</span>
              </li>
            ))}
          </ol>

          <div className="rise-in mt-6 flex flex-col gap-3 sm:flex-row sm:items-center" style={delay(0.24)}>
            <Button
              href={routes.tryOn}
              size="lg"
              icon={<ArrowRight className="size-4" />}
              className="h-14 w-full text-base shadow-float sm:h-12 sm:w-auto"
            >
              Try it free now
            </Button>
            <Link
              href={routes.howItWorks}
              className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-primary-600 underline-offset-4 hover:underline sm:h-12 sm:text-base"
            >
              See how it works
            </Link>
          </div>

          <ul className="rise-in mt-6 divide-y divide-line rounded-2xl border border-line bg-white/90 sm:max-w-xl" style={delay(0.32)}>
            {promises.map((item) => (
              <li key={item.title} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-600">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{item.title}</span>
                  <span className="block text-sm leading-snug text-muted">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="rise-in mt-4 text-xs text-muted sm:text-sm" style={delay(0.4)}>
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
