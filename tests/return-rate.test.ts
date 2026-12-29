import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateReturns, checkReturnInput } from "../src/lib/tools/return-rate";

const base = { sold: 400, returned: 90, costPerReturn: 8, productCost: 15, lostPercent: 20 };

describe("calculateReturns", () => {
  it("matches the example worked out on the page", () => {
    const result = calculateReturns(base);
    assert.equal(result.rate, 22.5);
    assert.equal(result.handling, 720);
    assert.equal(result.lostStock, 270);
    assert.equal(result.monthly, 990);
    assert.equal(result.yearly, 11_880);
    assert.equal(result.perReturn, 11);
    assert.equal(result.tenthSaved, 99);
  });

  it("handles no returns without dividing by zero", () => {
    const result = calculateReturns({ ...base, returned: 0 });
    assert.equal(result.rate, 0);
    assert.equal(result.perReturn, 0);
    assert.equal(result.monthly, 0);
  });

  it("gives a rate when the costs are left at zero", () => {
    assert.equal(calculateReturns({ sold: 3, returned: 1, costPerReturn: 0, productCost: 0, lostPercent: 0 }).rate, 33.3);
  });
});

describe("checkReturnInput", () => {
  it("accepts good numbers and names the first bad field", () => {
    assert.equal(checkReturnInput(base), null);
    assert.equal(checkReturnInput({ ...base, sold: 0 }), "sold");
    assert.equal(checkReturnInput({ ...base, sold: Number.NaN }), "sold");
    assert.equal(checkReturnInput({ ...base, returned: 401 }), "returned");
    assert.equal(checkReturnInput({ ...base, productCost: -1 }), "productCost");
    assert.equal(checkReturnInput({ ...base, lostPercent: 101 }), "lostPercent");
  });
});
