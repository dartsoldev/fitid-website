import { describe, it } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { WATERMARK_PNG_BASE64 } from "../src/lib/tryon/watermark-image";

describe("watermark badge", () => {
  it("is a small transparent PNG of the expected size", async () => {
    const png = Buffer.from(WATERMARK_PNG_BASE64, "base64");
    const meta = await sharp(png).metadata();
    assert.equal(meta.format, "png");
    assert.equal(meta.width, 620);
    assert.equal(meta.height, 120);
    assert.ok(meta.hasAlpha);
    assert.ok(png.length < 20_000);
  });
});
