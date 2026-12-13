import type { Metadata } from "next";
import { EmbedTryOn } from "@/components/embed/EmbedTryOn";
import { tryOnConfigured } from "@/lib/tryon/server";

export const metadata: Metadata = {
  title: "See it on you",
  robots: { index: false, follow: false },
};

// Depends on the query string and on server env vars.
export const dynamic = "force-dynamic";

function httpsUrl(value: string | string[] | undefined): URL | null {
  if (typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || (process.env.NODE_ENV !== "production" && url.protocol === "http:") ? url : null;
  } catch {
    return null;
  }
}

/** How many other colours of the product the panel will offer. */
const MAX_MORE = 4;

/**
 * The page the store widget opens in an iframe:
 *   /embed?garment=<product image url>&origin=<the store's origin>
 *          [&more=<other colour image url>]...   [&outfit=<matching product image url>]...
 */
export default async function EmbedPage({ searchParams }: PageProps<"/embed">) {
  const params = await searchParams;
  const garment = httpsUrl(params.garment);
  const origin = httpsUrl(params.origin);
  const links = (values: string | string[] | undefined) =>
    [values ?? []]
      .flat()
      .map((value) => httpsUrl(value)?.toString())
      .filter((value, index, all): value is string => Boolean(value) && value !== garment?.toString() && all.indexOf(value) === index)
      .slice(0, MAX_MORE);
  const more = links(params.more);
  const outfit = links(params.outfit).filter((value) => !more.includes(value));

  if (!garment || !origin || !tryOnConfigured()) {
    return (
      <main className="flex flex-1 items-center justify-center p-6 text-center">
        <p className="max-w-sm text-sm text-muted">
          {tryOnConfigured()
            ? "This try-on could not be opened because the product image is missing. Please go back and try again."
            : "Try-on is offline right now. Please check back soon."}
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-white">
      <EmbedTryOn garmentUrl={garment.toString()} moreGarments={more} outfitGarments={outfit} storeOrigin={origin.origin} />
    </main>
  );
}
