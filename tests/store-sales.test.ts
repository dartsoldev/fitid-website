import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  attributeOrder,
  buyingRate,
  cleanCurrency,
  cleanOrderId,
  cleanPage,
  cleanPages,
  cleanVisitor,
  compareRates,
  parseTotalCents,
  thankYouLine,
} from "../src/lib/stores/sales-rules";

const DAY = 86_400_000;

describe("sales after a try-on: what the store's page sends", () => {
  it("accepts only the widget's random shopper id", () => {
    assert.equal(cleanVisitor("a1B2c3D4e5F6g7H8i9J0k1"), "a1B2c3D4e5F6g7H8i9J0k1");
    assert.equal(cleanVisitor("short"), null);
    assert.equal(cleanVisitor("has spaces in it 1234567"), null);
    assert.equal(cleanVisitor("someone@example.com-padding"), null);
    assert.equal(cleanVisitor(42), null);
  });

  it("keeps product pages as their path, so any of the store's addresses match", () => {
    assert.equal(cleanPage("https://www.shop.com/products/Blue-Dress/?variant=1#top"), "/products/blue-dress");
    assert.equal(cleanPage("/products/blue-dress"), "/products/blue-dress");
    assert.equal(cleanPage("/"), null);
    assert.equal(cleanPage(""), null);
    assert.deepEqual(cleanPages("/products/a, https://shop.com/products/b, /products/a, ,"), ["/products/a", "/products/b"]);
    assert.equal(cleanPages(Array.from({ length: 50 }, (_, i) => `/p/${i}`)).length, 20);
  });

  it("reads order numbers and totals the way stores write them", () => {
    assert.equal(cleanOrderId("#1001"), "#1001");
    assert.equal(cleanOrderId(1001), "1001");
    assert.equal(cleanOrderId("ORDER_NUMBER"), "ORDER_NUMBER");
    assert.equal(cleanOrderId("<script>"), null);
    assert.equal(cleanOrderId(""), null);
    assert.equal(parseTotalCents("59.90"), 5990);
    assert.equal(parseTotalCents("$1,299.00"), 129900);
    assert.equal(parseTotalCents(59.9), 5990);
    assert.equal(parseTotalCents("0"), 0);
    assert.equal(parseTotalCents("-5"), null);
    assert.equal(parseTotalCents("ORDER_TOTAL"), null);
    assert.equal(parseTotalCents("99999999999"), null);
    assert.equal(cleanCurrency("eur"), "EUR");
    assert.equal(cleanCurrency("dollars"), "USD");
  });
});

describe("sales after a try-on: matching an order to a try-on", () => {
  const orderAt = new Date("2027-01-10T12:00:00Z");

  it("credits a try-on in the 7 days before the order", () => {
    const memory = { triedAt: new Date(orderAt.getTime() - 3 * DAY), triedPages: ["/products/blue-dress"] };
    assert.deepEqual(attributeOrder(memory, orderAt, ["/products/blue-dress", "/products/belt"]), { afterTryOn: true, triedProduct: true });
    assert.deepEqual(attributeOrder(memory, orderAt, ["/products/belt"]), { afterTryOn: true, triedProduct: false });
  });

  it("does not credit an old try-on, a later one, or none", () => {
    assert.deepEqual(attributeOrder({ triedAt: new Date(orderAt.getTime() - 8 * DAY), triedPages: ["/p"] }, orderAt, ["/p"]), { afterTryOn: false, triedProduct: false });
    assert.deepEqual(attributeOrder({ triedAt: new Date(orderAt.getTime() + 60_000) }, orderAt, []), { afterTryOn: false, triedProduct: false });
    assert.deepEqual(attributeOrder(null, orderAt, ["/p"]), { afterTryOn: false, triedProduct: false });
  });

  it("compares the buying rate with and without a try-on", () => {
    const rates = compareRates({
      visitors: 200,
      triedVisitors: 40,
      orders: 14,
      ordersAfterTryOn: 6,
      ordersWithTriedProduct: 4,
      buyersAfterTryOn: 6,
      buyersWithoutTryOn: 8,
      revenueAfterTryOn: [],
    });
    assert.deepEqual(rates, { withTryOn: 15, withoutTryOn: 5 });
    assert.equal(buyingRate(1, 0), null);
    assert.equal(buyingRate(5, 3), 100);
  });

  it("gives the store a ready line for its thank-you page", () => {
    const line = thankYouLine("https://www.tryonclick.com/widget.js", "tk_abcdefghijklmnopqrstu");
    assert.match(line, /data-key="tk_abcdefghijklmnopqrstu"/);
    assert.match(line, /data-order="ORDER_NUMBER" data-total="ORDER_TOTAL"/);
  });
});
