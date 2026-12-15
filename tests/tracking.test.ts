import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { startTracking, track, trackPageView } from "../src/lib/tracking/client";
import { readTrackingIds, TRACKED_EVENTS, trackingOn } from "../src/lib/tracking/config";

describe("visitor tracking settings", () => {
  it("is off when nothing is set", () => {
    const ids = readTrackingIds({});
    assert.deepEqual(ids, { ga: "", gtm: "", pixel: "" });
    assert.equal(trackingOn(ids), false);
  });
  it("accepts real-looking IDs", () => {
    const ids = readTrackingIds({ NEXT_PUBLIC_GA_ID: " G-AB12CD34EF ", NEXT_PUBLIC_META_PIXEL_ID: "123456789012345" });
    assert.deepEqual(ids, { ga: "G-AB12CD34EF", gtm: "", pixel: "123456789012345" });
    assert.equal(trackingOn(ids), true);
  });
  it("ignores anything that is not an ID (so nothing odd reaches the page or the security rules)", () => {
    const ids = readTrackingIds({ NEXT_PUBLIC_GA_ID: "UA-1234-1", NEXT_PUBLIC_META_PIXEL_ID: "12345'><script>" });
    assert.equal(trackingOn(ids), false);
  });
  it("uses Meta's standard names for the events that have one", () => {
    assert.equal(TRACKED_EVENTS.store_created.meta, "Lead");
    assert.equal(TRACKED_EVENTS.begin_checkout.meta, "InitiateCheckout");
    assert.equal(TRACKED_EVENTS.try_on_started.metaStandard, false);
  });
  it("accepts a Tag Manager ID, and refuses one in the wrong place", () => {
    assert.equal(readTrackingIds({ NEXT_PUBLIC_GTM_ID: "GTM-AB12CD3" }).gtm, "GTM-AB12CD3");
    assert.equal(trackingOn(readTrackingIds({ NEXT_PUBLIC_GTM_ID: "GTM-AB12CD3" })), true);
    assert.equal(trackingOn(readTrackingIds({ NEXT_PUBLIC_GTM_ID: "G-AB12CD34EF" })), false);
  });
  it("loads Tag Manager only when started, and sends it pages and events", () => {
    const scripts: string[] = [];
    const win: { dataLayer?: Record<string, unknown>[]; location: { href: string } } = { location: { href: "https://www.tryonclick.com/" } };
    const doc = { querySelector: () => null, createElement: () => ({ src: "" }), head: { appendChild: (el: { src: string }) => scripts.push(el.src) } };
    Object.assign(globalThis, { window: win, document: doc });
    try {
      track("try_on_started");
      assert.equal(win.dataLayer, undefined);
      startTracking({ ga: "", gtm: "GTM-AB12CD3", pixel: "" });
      startTracking({ ga: "", gtm: "GTM-AB12CD3", pixel: "" });
      assert.deepEqual(scripts, ["https://www.googletagmanager.com/gtm.js?id=GTM-AB12CD3"]);
      trackPageView("/try-on");
      track("try_on_started", { source: "demo" });
      assert.deepEqual(win.dataLayer!.map((e) => e.event), ["gtm.js", "site_page_view", "site_try_on_started"]);
    } finally {
      delete (globalThis as Record<string, unknown>).window;
      delete (globalThis as Record<string, unknown>).document;
    }
  });
});
