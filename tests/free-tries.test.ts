import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TRYON_FREE_GUEST } from "../src/lib/tryon/config";
import { addFreeTry, freeTriesLeft, readFreeTries, removeFreeTry } from "../src/lib/tryon/free-tries";

const A = "job_aaaaaaaa1";
const B = "job_bbbbbbbb2";

describe("free try-ons without an account", () => {
  it("gives each device 2", () => {
    assert.equal(TRYON_FREE_GUEST, 2);
    assert.equal(freeTriesLeft(readFreeTries(undefined)), 2);
  });

  it("counts down 2, 1, 0", () => {
    const first = addFreeTry([], A);
    assert.equal(freeTriesLeft(readFreeTries(first)), 1);
    const second = addFreeTry(readFreeTries(first), B);
    assert.equal(second, `${A}.${B}`);
    assert.equal(freeTriesLeft(readFreeTries(second)), 0);
  });

  it("treats the old one-id cookie as one try used, so earlier visitors get one more", () => {
    assert.deepEqual(readFreeTries(A), [A]);
    assert.equal(freeTriesLeft(readFreeTries(A)), 1);
  });

  it("gives back a failed free try", () => {
    const used = readFreeTries(`${A}.${B}`);
    assert.equal(removeFreeTry(used, A), B);
    assert.equal(removeFreeTry([A], A), "");
  });

  it("ignores junk and repeats in the cookie, and never counts more than 2", () => {
    assert.deepEqual(readFreeTries(`${A}.${A}`), [A]);
    assert.deepEqual(readFreeTries("bad;value.<x>"), []);
    assert.equal(readFreeTries(`${A}.${B}.job_cccccccc3`).length, 2);
  });
});
