import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { seoTargets } from "../src/lib/admin/seed/seo-targets";
import { relatedReading } from "../src/constants/related-reading";

describe("article search targets", () => {
  const entries = Object.entries(seoTargets);

  it("covers every article the site links to", () => {
    const linked = new Set(Object.values(relatedReading).flat().map((link) => link.slug));
    for (const slug of linked) assert.ok(seoTargets[slug], `no search target for ${slug}`);
  });

  it("keeps titles and descriptions within what Google shows", () => {
    for (const [slug, t] of entries) {
      assert.ok(t.metaTitle.length <= 50, `${slug} title is ${t.metaTitle.length} characters`);
      assert.ok(t.metaDescription.length <= 155, `${slug} description is ${t.metaDescription.length} characters`);
    }
  });

  it("uses each target search once, so articles don't compete", () => {
    const keywords = entries.map(([, t]) => t.focusKeyword);
    assert.equal(new Set(keywords).size, keywords.length);
  });
});
