import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readTrackingIds, TRACKED_EVENTS, trackingOn } from "../src/lib/tracking/config";

describe("visitor tracking settings", () => {
  it("is off when nothing is set", () => {
    const ids = readTrackingIds({});
    assert.deepEqual(ids, { ga: "", pixel: "" });
    assert.equal(trackingOn(ids), false);
  });
  it("accepts real-looking IDs", () => {
    const ids = readTrackingIds({ NEXT_PUBLIC_GA_ID: " G-AB12CD34EF ", NEXT_PUBLIC_META_PIXEL_ID: "123456789012345" });
    assert.deepEqual(ids, { ga: "G-AB12CD34EF", pixel: "123456789012345" });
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
});
