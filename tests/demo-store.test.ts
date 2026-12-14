import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { chartRows, demoProducts, getDemoProduct } from "../src/constants/demo-store";
import { faqGroups } from "../src/constants/faq";
import { sanitizeStoreChart } from "../src/lib/size/store-chart";

describe("demo store", () => {
  it("has unique products with pictures that exist", () => {
    const slugs = demoProducts.map((product) => product.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const product of demoProducts) {
      assert.ok(product.colours.length >= 1, product.slug);
      for (const colour of product.colours) {
        assert.match(colour.image, /^\/demo-store\/[a-z-]+\.jpg$/);
        assert.ok(existsSync(join(process.cwd(), "public", colour.image)), colour.image);
      }
    }
  });

  it("gives every product a size chart the widget accepts", () => {
    for (const product of demoProducts) {
      assert.deepEqual(sanitizeStoreChart(JSON.parse(JSON.stringify(product.chart))), product.chart, product.slug);
      assert.equal(chartRows(product.chart).rows.length, product.chart.sizes.length);
    }
    assert.deepEqual(chartRows(getDemoProduct("straight-chino")!.chart).rows[0], { size: "30", cm: "74 to 79", inches: "29.1 to 31.1" });
  });

  it("pairs a product only with real products of the other half of an outfit", () => {
    for (const product of demoProducts) {
      for (const slug of product.pairsWith) {
        const pair = getDemoProduct(slug);
        assert.ok(pair, `${product.slug} -> ${slug}`);
        assert.notEqual(pair.chart.type, product.chart.type);
        assert.notEqual(pair.chart.type, "dresses");
      }
    }
  });
});

describe("faq page", () => {
  it("has no repeated question and no empty answer", () => {
    const items = faqGroups.flatMap((group) => group.items);
    assert.equal(new Set(items.map((item) => item.question)).size, items.length);
    assert.equal(new Set(faqGroups.map((group) => group.id)).size, faqGroups.length);
    for (const item of items) assert.ok(item.answer.length > 20 && item.question.endsWith("?"), item.question);
  });
});
