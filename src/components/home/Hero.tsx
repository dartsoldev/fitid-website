import type { CSSProperties } from "react";
import Link from "next/link";
import { CalendarDays, Check, Code2, Globe, ShoppingBag, Store } from "lucide-react";
import { BOOK_DEMO_URL } from "@/constants/booking";
import { routes } from "@/constants/routes";
import { TRYON_FREE_GUEST } from "@/lib/tryon/config";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroVisual } from "./HeroVisual";

const delay = (seconds: number) => ({ "--rise-delay": `${seconds}s` }) as CSSProperties;

/** True today through the one-line store button (and the API, in beta). */
const worksOn = [
  { icon: ShoppingBag, label: "Shopify", href: routes.shopify },
  { icon: Store, label: "WooCommerce", href: routes.woocommerce },
  { icon: Globe, label: "Any website", href: routes.install },
  { icon: Code2, label: "API", href: routes.developers },
];

/** Every line here must stay true to how the product really works. No invented ratings or customer numbers. */
const promises = [`First ${TRYON_FREE_GUEST} try-ons free, no account`, "No card needed", "Photos deleted within 7 days"];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="overflow-hidden border-b border-line bg-white">
      <Container className="grid gap-y-9 pb-14 pt-8 sm:pt-12 lg:grid-cols-[1.02fr_1fr] lg:gap-x-14 lg:gap-y-0 lg:pb-20 lg:pt-14">
        {/* Phones: words, then the picture, then the promises. Laptops: words and promises on the left. */}
        <div className="lg:self-end">
          <div className="rise-in flex flex-wrap items-center gap-2" style={delay(0)}>
            <span className="mr-1 text-sm text-muted">Works on</span>
            {worksOn.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-ink/30"
              >
                <item.icon className="size-3.5 text-primary-500" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </div>
          <h1
            id="hero-title"
            className="rise-in mt-6 text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance sm:text-6xl lg:text-[3.75rem]"
            style={delay(0.08)}
          >
            AI virtual <span className="whitespace-nowrap">try-on</span> for shoppers and stores.
          </h1>
          <p className="rise-in mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl" style={delay(0.16)}>
            Add one photo and see any outfit on yourself before you buy. Own a store? Put the same button on your product pages with one line of code.
          </p>

          <div className="rise-in mt-8 flex flex-col gap-3 sm:flex-row" style={delay(0.24)}>
            <Button href="#try-now" size="lg" className="h-14 px-7 shadow-float sm:h-13">
              Try it free
            </Button>
            <Button href={BOOK_DEMO_URL} variant="secondary" size="lg" icon={<CalendarDays className="size-4" />} iconPosition="left" className="h-14 px-6 shadow-card sm:h-13">
              Book a store demo
            </Button>
          </div>
        </div>

        <div className="rise-in lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" style={delay(0.2)}>
          <HeroVisual />
        </div>

        <div className="lg:self-start lg:pt-9">
          <ul className="rise-in flex max-w-xl flex-col gap-2 border-t border-line pt-5 text-sm text-muted sm:flex-row sm:flex-wrap sm:gap-x-6" style={delay(0.32)}>
            {promises.map((promise) => (
              <li key={promise} className="inline-flex items-center gap-2">
                <Check className="size-4 shrink-0 text-success" aria-hidden="true" strokeWidth={2.5} />
                {promise}
              </li>
            ))}
          </ul>
          <p className="rise-in mt-3 text-xs text-muted" style={delay(0.4)}>
            Try-ons show how clothes may look. The real fit can still vary.
          </p>
        </div>
      </Container>
    </section>
  );
}
