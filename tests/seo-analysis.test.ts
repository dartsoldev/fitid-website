import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analyzeSeo } from "../src/lib/seo/analysis";
import { md } from "../src/lib/admin/seed/markdown-lite";

const base = {
  title: "How Size Recommendation Systems Work",
  slug: "how-size-recommendation-systems-work",
  excerpt: "A plain explanation of how size recommendation tools turn measurements and charts into a size, with the trade-offs.",
  featuredImage: "",
  featuredImageAlt: "",
  metaTitle: "",
  metaDescription: "",
  focusKeyword: "size recommendation",
  noindex: false,
};

describe("analyzeSeo", () => {
  it("flags missing title and description", () => {
    const checks = analyzeSeo({ ...base, title: "", excerpt: "", content: md("Hello") });
    assert.equal(checks.find((c) => c.id === "title-length")?.level, "warn");
    assert.equal(checks.find((c) => c.id === "description-length")?.level, "warn");
  });

  it("recognises the keyword in title, slug, intro and headings", () => {
    const content = md("Size recommendation tools compare your body to a chart.\n\n## How a size recommendation is made\n\nMore text.");
    const checks = analyzeSeo({ ...base, content });
    for (const id of ["keyword-title", "keyword-slug", "keyword-intro", "keyword-headings"]) {
      assert.equal(checks.find((c) => c.id === id)?.level, "good", id);
    }
  });

  it("warns on keyword stuffing instead of rewarding it", () => {
    const stuffed = md(Array.from({ length: 12 }, () => "size recommendation size recommendation").join(" "));
    const checks = analyzeSeo({ ...base, content: stuffed });
    assert.equal(checks.find((c) => c.id === "keyword-density")?.level, "warn");
  });

  it("never produces a numeric score", () => {
    const checks = analyzeSeo({ ...base, content: md("Hello") });
    assert.ok(checks.every((c) => !/score|\d+\/100/i.test(c.label)));
  });
});
