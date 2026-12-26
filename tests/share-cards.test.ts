import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { sitemapRoutes } from "../src/constants/routes";
import { shareCards, shareImagePath } from "../src/constants/share-cards";
import { createMetadata } from "../src/lib/seo";

describe("share pictures", () => {
  it("gives every public page its own card", () => {
    for (const { path } of sitemapRoutes) assert.ok(shareCards[path], `no share card for ${path}`);
  });

  it("uses headlines that fit and pictures that exist", () => {
    for (const [path, card] of Object.entries(shareCards)) {
      assert.ok(card.headline.length <= 62, `${path} headline is ${card.headline.length} characters`);
      for (const file of card.art) assert.ok(existsSync(`public${file}`), `${path}: ${file} is missing`);
    }
  });

  it("points pages, articles and unknown pages to a JPEG", () => {
    assert.equal(shareImagePath("/"), "/og/home.jpg");
    assert.equal(shareImagePath("/integrations/shopify"), "/og/integrations/shopify.jpg");
    assert.equal(shareImagePath("/blog/a-post"), "/og/blog/a-post.jpg");
    assert.equal(shareImagePath("/account"), "/og/home.jpg");
  });

  it("states a size only for our own cards", () => {
    const images = (image?: string) => (createMetadata({ title: "T", description: "D", path: "/pricing", image }).openGraph?.images as { url: string; width?: number }[])[0]!;
    assert.match(images().url, /\/og\/pricing\.jpg$/);
    assert.equal(images().width, 1200);
    assert.equal(images("/api/x").width, undefined);
  });
});
