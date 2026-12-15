"use client";

import { CONSENT_KEY, TRACKED_EVENTS, type ConsentChoice, type TrackedEvent, type TrackingIds } from "./config";

type Gtag = (...args: unknown[]) => void;
type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    fbq?: Fbq;
    _fbq?: Fbq;
    __siteTracking?: TrackingIds;
  }
}

const YEAR_SECONDS = 365 * 24 * 60 * 60;

export function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Private mode: the banner simply shows again next visit.
  }
  document.cookie = `${CONSENT_KEY}=${choice}; Max-Age=${YEAR_SECONDS}; Path=/; SameSite=Lax`;
}

/** Ask the banner to open again (footer "Cookie settings"). */
export function openConsentSettings(): void {
  window.dispatchEvent(new Event("site:consent-open"));
}

function addScript(src: string): void {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Load the tools. Only ever called after the visitor pressed Accept. */
export function startTracking(ids: TrackingIds): void {
  if (window.__siteTracking) return;
  window.__siteTracking = ids;
  if (ids.ga) {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag() {
      // gtag must push the arguments object itself.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    // Page views are sent by the page-change listener, so the first one is not doubled.
    window.gtag("config", ids.ga, { send_page_view: false });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids.ga)}`);
  }
  if (ids.gtm) {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(ids.gtm)}`);
  }
  if (ids.pixel && !window.fbq) {
    // Meta's standard loader, written out instead of pasted as a minified string.
    const fbq = function fbq(...args: unknown[]) {
      const self = fbq as Fbq;
      if (self.callMethod) (self.callMethod as (...a: unknown[]) => void)(...args);
      else self.queue!.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    addScript("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", ids.pixel);
  }
}

export function trackPageView(path: string): void {
  const ids = window.__siteTracking;
  if (!ids) return;
  if (ids.ga && window.gtag) window.gtag("event", "page_view", { page_path: path, page_location: window.location.href });
  if (ids.gtm) window.dataLayer?.push({ event: "site_page_view", page_path: path });
  if (ids.pixel && window.fbq) window.fbq("track", "PageView");
}

/** Send one event to whichever tools are on. Does nothing without consent. */
export function track(event: TrackedEvent, params: Record<string, string | number> = {}): void {
  if (typeof window === "undefined") return;
  const ids = window.__siteTracking;
  if (!ids) return;
  const names = TRACKED_EVENTS[event];
  if (ids.ga && window.gtag) window.gtag("event", names.ga, params);
  // "site_" keeps these apart from the Analytics events, which share the same data layer.
  if (ids.gtm) window.dataLayer?.push({ ...params, event: `site_${names.ga}` });
  if (ids.pixel && window.fbq) window.fbq(names.metaStandard ? "track" : "trackCustom", names.meta, params);
}
