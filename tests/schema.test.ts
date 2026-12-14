import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { serializeJsonLd, softwareApplicationSchema } from "../src/lib/schema";

describe("softwareApplicationSchema", () => {
  const app = softwareApplicationSchema() as Record<string, unknown>;

  it("says it is free, in US dollars", () => {
    const offers = app.offers as Record<string, string>;
    assert.equal(offers.price, "0");
    assert.equal(offers.priceCurrency, "USD");
  });

  it("never claims ratings or reviews we do not have", () => {
    const text = serializeJsonLd(app);
    assert.ok(!/"(aggregateRating|ratingValue|review|reviewCount)"/.test(text));
  });
});
