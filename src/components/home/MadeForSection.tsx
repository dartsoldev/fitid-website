"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { TRYON_FREE_GUEST } from "@/lib/tryon/config";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

/**
 * "Made for you": one tab per kind of visitor, each with one picture, two lines and one button.
 * All tabs are in the page at once (hidden ones with the `hidden` attribute), so every link is
 * there for search engines. Every line must stay true to what works today.
 */
const tabs = [
  {
    id: "shoppers",
    label: "Shoppers",
    title: "See it on you before you buy",
    text: `Add one photo and pick any garment. Your first ${TRYON_FREE_GUEST} try-ons are free, with no account.`,
    button: { label: "Try it free", href: routes.tryOn },
    image: "/tryons/w1-after.webp",
    alt: "Try-on result: a woman wearing a cream knit sweater",
  },
  {
    id: "occasions",
    label: "Weddings and prom",
    title: "Try the dress before the fitting",
    text: "See a wedding, prom or formal dress on your own photo, then share the picture before anyone orders.",
    button: { label: "Try on a dress", href: routes.formalTryOn },
    image: "/hero/look-emerald.webp",
    alt: "Try-on result: a woman wearing an emerald wrap dress",
  },
  {
    id: "stores",
    label: "Clothing stores",
    title: "Give every shopper a fitting room",
    text: "Paste one line of code and shoppers see your clothes on their own photo. Your dashboard shows the try-on numbers.",
    button: { label: "Tryonclick for Business", href: routes.business },
    image: "/tryons/m2-after.webp",
    alt: "Try-on result: a man wearing a grey sweater",
  },
  {
    id: "developers",
    label: "Developers",
    title: "Build try-on into your own site",
    text: "Send a photo and a garment picture to the API and get the try-on picture back. The API is in beta.",
    button: { label: "See the API", href: routes.developers },
    image: "/tryons/m3-after.webp",
    alt: "Try-on result: a young man wearing an olive overshirt",
  },
] as const;

export function MadeForSection() {
  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("shoppers");

  return (
    <section aria-labelledby="made-for-title" className="reveal bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <h2 id="made-for-title" className="text-center text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Made for you
        </h2>
        <div role="tablist" aria-label="Who Tryonclick is for" className="mx-auto mt-8 flex max-w-full gap-1 overflow-x-auto rounded-full [scrollbar-width:none] border border-line bg-surface p-1 sm:w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`made-for-tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls={`made-for-panel-${tab.id}`}
              onClick={() => setActive(tab.id)}
              className={cn(
                "h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors sm:px-5",
                active === tab.id ? "bg-ink text-white shadow-card" : "text-muted hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`made-for-panel-${tab.id}`}
            aria-labelledby={`made-for-tab-${tab.id}`}
            hidden={active !== tab.id}
            className="mf-panel mx-auto mt-8 max-w-4xl overflow-hidden rounded-3xl border border-line bg-surface"
          >
            <div className="grid items-center sm:grid-cols-[2fr_3fr]">
              <div className="relative aspect-[4/3] sm:aspect-[4/5]">
                <Image src={tab.image} alt={tab.alt} fill sizes="(min-width: 640px) 360px, 100vw" className="object-cover object-top" />
              </div>
              <div className="p-6 sm:p-10">
                <h3 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{tab.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{tab.text}</p>
                <Button href={tab.button.href} className="mt-6" icon={<ArrowRight className="size-4" />}>
                  {tab.button.label}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
