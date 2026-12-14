import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { md } from "../src/lib/admin/seed/markdown-lite";

describe("md tables", () => {
  it("turns a pipe table into header and body rows", () => {
    const doc = md("Intro.\n\n| Size | Chest |\n|---|---|\n| S | 86 to 94 |\n| M | 94 to 102 |\n\nAfter.");
    const table = doc.content?.find((node) => node.type === "table");
    assert.ok(table, "no table found");
    const rows = table.content ?? [];
    assert.equal(rows.length, 3);
    assert.equal(rows[0].content?.[0].type, "tableHeader");
    assert.equal(rows[1].content?.[0].type, "tableCell");
    assert.equal(doc.content?.at(-1)?.type, "paragraph");
  });

  it("leaves a line starting with | alone when no divider follows", () => {
    const doc = md("| not a table");
    assert.equal(doc.content?.[0].type, "paragraph");
  });
});
