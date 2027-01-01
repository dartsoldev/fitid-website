import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateRoi, checkRoiInput, cheapestPlan, estimateTryOns, type RoiInput } from "../src/lib/tools/try-on-roi";
import { PAID_PLAN_IDS, storePlans } from "../src/lib/stores/rules";

const plans = PAID_PLAN_IDS.map((id) => storePlans()[id]);
const store: RoiInput = { visitors: 5000, orders: 150, orderValue: 60, marginPercent: 40, usePercent: 3 };

describe("try-on ROI calculator", () => {
  it("estimates try-ons the same way as the pricing guide", () => {
    assert.equal(estimateTryOns(5000, 3), 300);
    assert.equal(estimateTryOns(1000, 5), 100);
  });

  it("picks the cheapest plan, counting extra try-ons", () => {
    assert.deepEqual([cheapestPlan(100, plans).plan.id, cheapestPlan(100, plans).cost], ["starter", 9.99]);
    assert.deepEqual([cheapestPlan(300, plans).plan.id, cheapestPlan(300, plans).cost], ["growth", 17.99]);
    assert.deepEqual([cheapestPlan(1000, plans).plan.id, cheapestPlan(1000, plans).cost], ["pro", 47.99]);
    // 150 try-ons: Starter with 50 extras at $0.10 ($14.99) beats Growth ($17.99).
    assert.deepEqual([cheapestPlan(150, plans).plan.id, cheapestPlan(150, plans).cost], ["starter", 14.99]);
    // 200 try-ons: Starter with 100 extras ($19.99) loses to Growth ($17.99).
    assert.equal(cheapestPlan(200, plans).plan.id, "growth");
    assert.equal(cheapestPlan(0, plans).plan.id, "starter");
  });

  it("works out the break-even point without any guess", () => {
    const r = calculateRoi(store, plans);
    assert.equal(r.tryOns, 300);
    assert.equal(r.plan?.id, "growth");
    assert.equal(r.cost, 17.99);
    assert.equal(r.profitPerOrder, 24);
    assert.equal(r.breakEvenOrders, 1);
    assert.equal(r.breakEvenPercent, 0.7);
    assert.equal(r.guess, null);
  });

  it("rounds the break-even up to whole orders, and uses the store's own price when given", () => {
    const r = calculateRoi({ ...store, ownCost: 79 }, plans);
    assert.equal(r.plan, null);
    assert.equal(r.breakEvenOrders, 4);
    assert.equal(calculateRoi({ ...store, ownCost: 48 }, plans).breakEvenOrders, 2);
    assert.equal(calculateRoi({ ...store, ownCost: 0 }, plans).breakEvenOrders, 0);
  });

  it("values the owner's own guess, and can show a loss", () => {
    const good = calculateRoi({ ...store, extraOrdersPercent: 2 }, plans).guess!;
    assert.equal(good.extraOrders, 3);
    assert.equal(good.extraProfit, 72);
    assert.equal(Math.round(good.net * 100) / 100, 54.01);
    assert.equal(good.roiPercent, 300);

    const bad = calculateRoi({ ...store, ownCost: 200, extraOrdersPercent: 1 }, plans).guess!;
    assert.equal(bad.extraProfit, 36);
    assert.ok(bad.net < 0);
    assert.equal(bad.roiPercent, -82);
  });

  it("adds saved returns only when all three return numbers are given", () => {
    const withReturns = calculateRoi({ ...store, returnPercent: 20, costPerReturn: 8, fewerReturnsPercent: 10 }, plans).guess!;
    assert.equal(withReturns.returnsAvoided, 3);
    assert.equal(withReturns.returnsSaved, 24);
    assert.equal(withReturns.extraProfit, 0);
    assert.equal(calculateRoi({ ...store, fewerReturnsPercent: 10 }, plans).guess, null);
    assert.equal(calculateRoi({ ...store, ownCost: 0, extraOrdersPercent: 2 }, plans).guess!.roiPercent, null);
  });

  it("names the first field that needs fixing", () => {
    assert.equal(checkRoiInput(store), null);
    assert.equal(checkRoiInput({ ...store, visitors: 0 }), "visitors");
    assert.equal(checkRoiInput({ ...store, orders: Number.NaN }), "orders");
    assert.equal(checkRoiInput({ ...store, orderValue: 0 }), "orderValue");
    assert.equal(checkRoiInput({ ...store, marginPercent: 120 }), "marginPercent");
    assert.equal(checkRoiInput({ ...store, usePercent: 0 }), "usePercent");
    assert.equal(checkRoiInput({ ...store, ownCost: -1 }), "ownCost");
    assert.equal(checkRoiInput({ ...store, returnPercent: 101 }), "returnPercent");
    assert.equal(checkRoiInput({ ...store, fewerReturnsPercent: 150 }), "fewerReturnsPercent");
  });
});
