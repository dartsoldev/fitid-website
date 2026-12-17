import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { csvCell, csvFileName, toCsv } from "../src/lib/admin/csv";
import { CREDIT_PACKS, perTryOn } from "../src/lib/billing/packs";
import { DEFAULT_EMAIL_AUTOMATION, LOW_CREDITS_MAX, isLowBalance, parseLowCreditsAt } from "../src/lib/email/automation-rules";

describe("CSV downloads", () => {
  it("quotes every cell and doubles quotes inside", () => {
    assert.equal(csvCell('Sam "the shopper", NY'), '"Sam ""the shopper"", NY"');
    assert.equal(csvCell(10), '"10"');
    assert.equal(csvCell(null), '""');
  });

  it("stops a name from running as a spreadsheet formula", () => {
    for (const bad of ["=HYPERLINK(\"x\")", "+1", "-2", "@SUM(A1)", "\tx"]) assert.ok(csvCell(bad).startsWith(`"'`), bad);
  });

  it("writes a header, rows, Excel line endings and a BOM", () => {
    const csv = toCsv(["Name", "Credits"], [["Sam", 3]]);
    assert.ok(csv.startsWith("﻿"));
    assert.equal(csv.slice(1), '"Name","Credits"\r\n"Sam","3"\r\n');
    assert.equal(csvFileName("customers", new Date("2026-12-17T10:00:00Z")), "customers-2026-12-17.csv");
  });
});

describe("running-low email rule", () => {
  it("is on at 5 credits by default", () => {
    assert.deepEqual(DEFAULT_EMAIL_AUTOMATION, { lowCreditsOn: true, lowCreditsAt: 5 });
  });

  it("counts 1 to the number as low, but not 0 (it has its own email) and not more", () => {
    const on = DEFAULT_EMAIL_AUTOMATION;
    assert.equal(isLowBalance(5, on), true);
    assert.equal(isLowBalance(1, on), true);
    assert.equal(isLowBalance(0, on), false);
    assert.equal(isLowBalance(6, on), false);
    assert.equal(isLowBalance(3, { ...on, lowCreditsOn: false }), false);
  });

  it("accepts only a whole number from 1 to the maximum", () => {
    assert.equal(parseLowCreditsAt(" 5 "), 5);
    assert.equal(parseLowCreditsAt(String(LOW_CREDITS_MAX)), LOW_CREDITS_MAX);
    for (const bad of ["0", "51", "2.5", "-1", "", "abc", null, 5]) assert.equal(parseLowCreditsAt(bad), null, String(bad));
  });
});

describe("credit plans", () => {
  it("start at $6.99 and get cheaper per picture as they grow", () => {
    const sorted = [...CREDIT_PACKS].sort((a, b) => a.priceCents - b.priceCents);
    assert.equal(sorted[0]!.priceCents, 699);
    for (let i = 1; i < sorted.length; i += 1) {
      assert.ok(sorted[i]!.priceCents / sorted[i]!.credits < sorted[i - 1]!.priceCents / sorted[i - 1]!.credits);
    }
    assert.equal(CREDIT_PACKS.filter((p) => p.popular).length, 1);
    assert.equal(perTryOn(sorted[0]!), "11.7¢");
  });
});
