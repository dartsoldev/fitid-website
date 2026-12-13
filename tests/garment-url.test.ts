import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { toGarmentUrl } from "../src/lib/tryon/server";

describe("toGarmentUrl (product image links from the store widget)", () => {
  it("accepts ordinary public https image links", () => {
    assert.equal(toGarmentUrl("https://cdn.shopify.com/s/files/1/shirt.jpg?v=3"), "https://cdn.shopify.com/s/files/1/shirt.jpg?v=3");
    assert.equal(toGarmentUrl("https://shop.example-store.co.uk/img/a.webp#zoom"), "https://shop.example-store.co.uk/img/a.webp");
  });

  it("rejects anything that is not a plain public https address", () => {
    const bad = [
      "http://cdn.shopify.com/shirt.jpg", // not https
      "https://127.0.0.1/shirt.jpg", // IP address
      "https://10.0.0.5/shirt.jpg",
      "https://[::1]/shirt.jpg",
      "https://2130706433/shirt.jpg", // IP written as a number
      "https://localhost/shirt.jpg",
      "https://printer.local/shirt.jpg",
      "https://db.internal/shirt.jpg",
      "https://intranet/shirt.jpg", // no dot
      "https://user:pass@cdn.shopify.com/shirt.jpg", // credentials
      "https://cdn.shopify.com:8443/shirt.jpg", // odd port
      "ftp://cdn.shopify.com/shirt.jpg",
      "file:///etc/passwd",
      "javascript:alert(1)",
      "data:image/png;base64,AAAA",
      "not a url",
      "",
    ];
    for (const value of bad) assert.throws(() => toGarmentUrl(value), Error, value);
    assert.throws(() => toGarmentUrl(null));
    assert.throws(() => toGarmentUrl(`https://cdn.shopify.com/${"a".repeat(2100)}.jpg`));
  });
});
