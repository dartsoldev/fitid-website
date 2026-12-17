/**
 * Visitor tracking (Google Analytics 4, Google Tag Manager and the Meta Pixel), shared by server and browser.
 *
 * Off until an ID is set (in .env.local, and in Vercel for the live site):
 *   NEXT_PUBLIC_GA_ID          G-XXXXXXXXXX  (Google Analytics 4, web data stream)
 *   NEXT_PUBLIC_GTM_ID         GTM-XXXXXXX   (Google Tag Manager, web container)
 *   NEXT_PUBLIC_META_PIXEL_ID  15-16 digits  (Meta Events Manager)
 * Analytics already runs through NEXT_PUBLIC_GA_ID. Do not add a Google Analytics tag with the
 * same G- ID inside Tag Manager as well, or every visit is counted twice.
 * With no ID there is no cookie banner and nothing is loaded. With an ID, nothing loads
 * until the visitor presses "Accept" on the banner.
 */
export interface TrackingIds {
  ga: string;
  gtm: string;
  pixel: string;
}

export function readTrackingIds(env: Record<string, string | undefined> = process.env): TrackingIds {
  const ga = env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
  const gtm = env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
  const pixel = env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";
  return {
    ga: /^G-[A-Z0-9]{4,12}$/.test(ga) ? ga : "",
    gtm: /^GTM-[A-Z0-9]{4,12}$/.test(gtm) ? gtm : "",
    pixel: /^\d{10,20}$/.test(pixel) ? pixel : "",
  };
}

export const trackingOn = (ids: TrackingIds) => Boolean(ids.ga || ids.gtm || ids.pixel);

/** The events the site sends, and their names in each tool. */
export const TRACKED_EVENTS = {
  try_on_started: { ga: "try_on_started", meta: "TryOn", metaStandard: false },
  sign_in_clicked: { ga: "sign_in_clicked", meta: "SignInClicked", metaStandard: false },
  sign_up_popup_shown: { ga: "sign_up_popup_shown", meta: "SignUpPopupShown", metaStandard: false },
  // GA4's own "share" event, with method (whatsapp, facebook, copy_link...).
  try_on_shared: { ga: "share", meta: "TryOnShared", metaStandard: false },
  store_created: { ga: "store_created", meta: "Lead", metaStandard: true },
  install_line_copied: { ga: "install_line_copied", meta: "InstallLineCopied", metaStandard: false },
  begin_checkout: { ga: "begin_checkout", meta: "InitiateCheckout", metaStandard: true },
} as const;

export type TrackedEvent = keyof typeof TRACKED_EVENTS;

/** Where the consent choice is kept in the visitor's browser (a year). */
export const CONSENT_KEY = "site_consent";
export type ConsentChoice = "accepted" | "declined";
