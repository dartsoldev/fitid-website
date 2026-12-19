import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { garments, knownGarment } from "../src/constants/garments";
import { EARLY_MONTH_BUDGET_USD, PICTURE_COST_USD, earlyBudgetLeft, estimatedMonthUsd, pollDelay } from "../src/lib/tryon/early-rules";

describe("early pictures: monthly budget", () => {
  it("counts each picture once: early ones that were used are already in the try-ons", () => {
    assert.equal(estimatedMonthUsd({ tryOns: 100, earlyStarted: 30, earlyUsed: 30 }), 100 * PICTURE_COST_USD);
    assert.equal(estimatedMonthUsd({ tryOns: 100, earlyStarted: 30, earlyUsed: 10 }), 120 * PICTURE_COST_USD);
  });
  it("stops before the budget is passed", () => {
    assert.ok(earlyBudgetLeft({ tryOns: 0, earlyStarted: 0, earlyUsed: 0 }));
    const most = Math.floor(EARLY_MONTH_BUDGET_USD / PICTURE_COST_USD);
    assert.ok(earlyBudgetLeft({ tryOns: most - 1, earlyStarted: 0, earlyUsed: 0 }));
    assert.ok(!earlyBudgetLeft({ tryOns: most, earlyStarted: 0, earlyUsed: 0 }));
  });
});

describe("asking whether the picture is ready", () => {
  it("asks more often when the picture is nearly due, then calms down", () => {
    assert.equal(pollDelay(1000), 1000);
    assert.equal(pollDelay(9000), 400);
    assert.equal(pollDelay(40_000), 1000);
  });
});

describe("our own garments need no checking by the AI", () => {
  it("knows every one of them from its link", () => {
    for (const garment of garments) {
      assert.deepEqual(knownGarment(`https://www.tryonclick.com${garment.image}`), { category: garment.kind, photoType: "flat-lay" }, garment.slug);
    }
  });
  it("says nothing about other pictures", () => {
    for (const url of [undefined, "https://shop.com/garments/red-shirt.jpg", "https://shop.com/p/1.jpg"]) assert.equal(knownGarment(url), null);
  });
});
