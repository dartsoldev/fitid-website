import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { marginToMarkup, markupFromPrice, markupToMargin, priceFromMarkup } from "../src/lib/tools/markup";

describe("clothing markup calculator", () => {
  it("sets a price from cost and markup", () => {
    assert.deepEqual(priceFromMarkup({ cost: 20, markup: 100 }), { cost: 20, price: 40, profit: 20, markupPercent: 100, marginPercent: 50 });
    assert.deepEqual(priceFromMarkup({ cost: 12, markup: 50 }), { cost: 12, price: 18, profit: 6, markupPercent: 50, marginPercent: 33.3 });
    assert.deepEqual(priceFromMarkup({ cost: 20, markup: 0 }), { cost: 20, price: 20, profit: 0, markupPercent: 0, marginPercent: 0 });
  });

  it("adds the extra costs of one item before the markup", () => {
    assert.deepEqual(priceFromMarkup({ cost: 15, extra: 5, markup: 150 }), { cost: 20, price: 50, profit: 30, markupPercent: 150, marginPercent: 60 });
  });

  it("finds the markup and margin from a price, and shows a loss", () => {
    assert.deepEqual(markupFromPrice({ cost: 20, price: 50 }), { cost: 20, price: 50, profit: 30, markupPercent: 150, marginPercent: 60 });
    assert.deepEqual(markupFromPrice({ cost: 18, extra: 2, price: 35 }), { cost: 20, price: 35, profit: 15, markupPercent: 75, marginPercent: 42.9 });
    const loss = markupFromPrice({ cost: 20, price: 15 });
    assert.ok(typeof loss === "object" && loss.profit === -5 && loss.markupPercent === -25 && loss.marginPercent === -33.3);
  });

  it("converts between markup and margin", () => {
    assert.equal(markupToMargin(100), 50);
    assert.equal(markupToMargin(50), 33.3);
    assert.equal(markupToMargin(25), 20);
    assert.equal(marginToMarkup(50), 100);
    assert.equal(marginToMarkup(60), 150);
    assert.equal(marginToMarkup(20), 25);
  });

  it("names the field that needs fixing", () => {
    assert.equal(priceFromMarkup({ cost: 0, markup: 50 }), "cost");
    assert.equal(priceFromMarkup({ cost: Number.NaN, markup: 50 }), "cost");
    assert.equal(priceFromMarkup({ cost: 10, extra: -1, markup: 50 }), "extra");
    assert.equal(priceFromMarkup({ cost: 10, markup: Number.NaN }), "markup");
    assert.equal(markupFromPrice({ cost: 10, price: 0 }), "price");
  });
});
