import type { Metadata } from "next";
import { headers } from "next/headers";
import { EmbedTryOn } from "@/components/embed/EmbedTryOn";
import { logger } from "@/lib/logger";
import { emailConfigured } from "@/lib/email/mailer";
import { checkStoreForEmbed } from "@/lib/stores";
import { cleanPage, cleanVisitor } from "@/lib/stores/sales-rules";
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
 *          [&key=<the store's public key>] [&visitor=<shopper's random id>&page=<product page path>]
 *
 * With a key, the store's website is checked (from the browser's Referer, else the origin the
 * widget reported) and try-ons are counted for that store. A missing or wrong key never stops
 * the shopper: the try-on still works, it is just not counted for any store.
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

  let storeToken: string | undefined;
  let emailStore: { name: string } | undefined;
  if (typeof params.key === "string" && params.key) {
    const referer = httpsUrl((await headers()).get("referer") ?? undefined);
    const check = await checkStoreForEmbed(params.key, referer?.origin ?? origin.origin).catch(() => null);
    if (check?.ok) {
      storeToken = check.token;
      // "Email me this look" only when the email can really be sent and the store can see the list.
      if (check.collectsEmails && emailConfigured()) emailStore = { name: check.storeName };
    }
    else logger.info("embed_store_key_not_used", { reason: check ? check.reason : "error", origin: referer?.origin ?? origin.origin });
  }

  const visitor = storeToken ? cleanVisitor(params.visitor) : null;
  const storeVisit = visitor ? { visitor, page: cleanPage(params.page) } : undefined;

  return (
    <main className="flex-1 bg-white">
      <EmbedTryOn
        garmentUrl={garment.toString()}
        moreGarments={more}
        outfitGarments={outfit}
        storeOrigin={origin.origin}
        storeToken={storeToken}
        storeVisit={storeVisit}
        emailStore={emailStore}
      />
    </main>
  );
}
