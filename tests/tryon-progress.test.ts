import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { estimateProgress, PROGRESS_MAX, waitingText } from "../src/lib/tryon/progress";

describe("try-on waiting screen", () => {
  it("starts at 0, never goes back, and never claims to be finished", () => {
    assert.equal(estimateProgress(0), 0);
    let last = 0;
    for (let second = 1; second <= 300; second++) {
      const now = estimateProgress(second);
      assert.ok(now >= last && now <= PROGRESS_MAX, `second ${second}: ${now}`);
      last = now;
    }
    assert.ok(PROGRESS_MAX < 100);
  });
  it("is most of the way at the usual 12 seconds", () => {
    const usual = estimateProgress(12);
    assert.ok(usual > 70 && usual < 90, String(usual));
  });
  it("explains a slow start only when it is slow", () => {
    assert.match(waitingText(true, 1).title, /Sending/);
    assert.match(waitingText(true, 20).detail, /internet/);
    assert.match(waitingText(false, 10).detail, /15 seconds/);
    assert.match(waitingText(false, 45).detail, /starting up/);
  });
});
