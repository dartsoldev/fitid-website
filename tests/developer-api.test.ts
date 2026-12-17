import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sizeReply, sizeRequest } from "../src/constants/api-docs";
import { decodeDataUrl, hashApiKey, keyHint, looksLikeApiJob, newApiKey, newJobId, readBearer, readIdempotencyKey, sizeFromRequest } from "../src/lib/developer/rules";

const person = { sex: "female", height_cm: 165, weight_kg: 62, category: "tops" };

describe("developer API: keys", () => {
  it("makes different keys that are accepted in the header", () => {
    const key = newApiKey("live");
    assert.match(key, /^tc_live_/);
    assert.notEqual(key, newApiKey("live"));
    assert.equal(readBearer(`Bearer ${key}`), key);
    assert.equal(readBearer(`bearer  ${key} `), key);
  });
  it("refuses anything else", () => {
    const key = newApiKey("test");
    for (const header of [null, "", key, `Basic ${key}`, "Bearer tk_storekey", `Bearer ${key}x`, `Bearer ${key} extra`]) assert.equal(readBearer(header), null);
  });
  it("never stores or lists the whole key", () => {
    const key = newApiKey("live");
    assert.ok(!hashApiKey(key).includes(key.slice(8)));
    assert.ok(keyHint(key).length < 15);
  });
});

describe("developer API: retries", () => {
  it("gives the same picture id for the same retry key, per account and kind of key", () => {
    const id = newJobId("a", "live", "order-1");
    assert.ok(looksLikeApiJob(id));
    assert.equal(id, newJobId("a", "live", "order-1"));
    assert.notEqual(id, newJobId("b", "live", "order-1"));
    assert.notEqual(id, newJobId("a", "test", "order-1"));
  });
  it("gives a new id without one", () => {
    const id = newJobId("a", "live", null);
    assert.ok(looksLikeApiJob(id));
    assert.notEqual(id, newJobId("a", "live", null));
  });
  it("checks the retry key", () => {
    assert.equal(readIdempotencyKey(null), null);
    assert.equal(readIdempotencyKey("order-1"), "order-1");
    for (const bad of ["", "two words", "x".repeat(101)]) assert.equal(readIdempotencyKey(bad), false);
  });
});

describe("developer API: images in JSON", () => {
  it("reads image data and nothing else", () => {
    assert.equal(decodeDataUrl("data:image/png;base64,aGk=")?.toString(), "hi");
    for (const bad of ["data:text/html;base64,aGk=", "data:image/png,hi", "data:image/png;base64,", "hello"]) assert.equal(decodeDataUrl(bad), null);
  });
});

describe("developer API: size", () => {
  it("answers exactly what the guide shows", () => {
    const body = JSON.parse(sizeRequest.slice(sizeRequest.indexOf("'{") + 1, sizeRequest.lastIndexOf("'")));
    const result = sizeFromRequest(body);
    assert.ok(result.ok);
    assert.deepEqual(result.size, JSON.parse(sizeReply));
  });
  it("uses the general chart when none is sent", () => {
    const result = sizeFromRequest(person);
    assert.ok(result.ok && result.size.chart === "generic");
  });
  it("explains bad input", () => {
    const bad: [object, RegExp][] = [
      [{ sex: "x" }, /"sex"/],
      [{ height_cm: "165" }, /"height_cm"/],
      [{ height_cm: 20 }, /"height_cm"/],
      [{ weight_kg: NaN }, /"weight_kg"/],
      [{ fit: "big" }, /"fit"/],
      [{ category: "shoes" }, /"category"/],
      [{ size_chart: null }, /"size_chart"/],
      [{ size_chart: [] }, /"size_chart"/],
      [{ size_chart: { sizes: [{ size: "S", chest: [90, 80] }] } }, /"size_chart"/],
      [{ sex: "male", category: "dresses" }, /men's dresses/],
    ];
    for (const [change, message] of bad) {
      const result = sizeFromRequest({ ...person, ...change });
      assert.ok(!result.ok, JSON.stringify(change));
      assert.match(result.error, message);
    }
  });
});
