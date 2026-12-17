import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { notFound } from "next/navigation";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { TRYON_FREE_GUEST } from "@/lib/tryon/config";
import { modelFetch } from "@/lib/tryon/server";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

/**
 * A try-on picture someone chose to share (a link sent on WhatsApp, Facebook, by email...).
 * Only people with the link can open it, it is never listed in search engines, and it goes
 * away with the picture itself (within 7 days).
 */
export const dynamic = "force-dynamic";

const ID = /^[A-Za-z0-9_-]{8,80}$/;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return createMetadata({
    title: "See how it looks on me",
    description: "Made with Tryonclick: try clothes on a photo of yourself with AI, free.",
    path: `/share/${ID.test(id) ? id : ""}`,
    // The picture itself is the preview in WhatsApp, Facebook and others.
    image: ID.test(id) ? `/api/tryon/${id}/image` : undefined,
    imageAlt: "A Tryonclick try-on picture",
    noIndex: true,
  });
}

async function pictureState(id: string): Promise<"ready" | "gone"> {
  try {
    const response = await modelFetch(`/status/${id}`, { timeoutMs: 15_000 });
    if (!response.ok) return "gone";
    const data = (await response.json()) as { status?: string };
    return data.status === "completed" ? "ready" : "gone";
  } catch {
    return "gone";
  }
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  if (!ID.test(id)) notFound();
  const state = await pictureState(id);

  return (
    <Section spacing="compact" containerSize="narrow">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-surface">
          {state === "ready" ? (
            // eslint-disable-next-line @next/next/no-img-element -- generated per request, served by our own API route
            <img src={`/api/tryon/${id}/image`} alt="A try-on picture made with Tryonclick" className="aspect-[3/4] w-full object-contain" />
          ) : (
            <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-3 px-6 text-center text-muted">
              <Sparkles className="size-8 text-primary-300" aria-hidden="true" />
              <p className="text-sm">This picture is no longer available. Shared pictures are removed after 7 days.</p>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide text-primary-500 uppercase">Made with Tryonclick</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">See clothes on yourself before you buy</h1>
          <p className="mt-3 text-[17px] text-muted">
            Add one photo, pick any garment, and our AI shows it on you in seconds. Your first {TRYON_FREE_GUEST} try-ons are free with no account,
            and you get {SIGNUP_BONUS_CREDITS} more when you sign in.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={`${routes.home}#try-now`} size="lg">
              Try it free
            </Button>
            <Button href={routes.howItWorks} variant="secondary" size="lg">
              How it works
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
