import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { docToPlainText, EMPTY_DOC, extractHeadings, isEmptyDoc, sanitizeDoc } from "../src/lib/content/schema";
import { md } from "../src/lib/admin/seed/markdown-lite";

describe("sanitizeDoc", () => {
  it("drops unknown node types and unsafe attributes", () => {
    const doc = sanitizeDoc({
      type: "doc",
      content: [
        { type: "script", content: [{ type: "text", text: "alert(1)" }] },
        { type: "paragraph", attrs: { onclick: "x" }, content: [{ type: "text", text: "ok" }] },
        { type: "iframe", attrs: { src: "https://evil" } },
      ],
    });
    assert.equal(doc.content.length, 1);
    assert.equal(doc.content[0].type, "paragraph");
    assert.equal(doc.content[0].attrs, undefined);
  });

  it("strips javascript: links but keeps https and relative links", () => {
    const doc = sanitizeDoc({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "bad", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] },
            { type: "text", text: "good", marks: [{ type: "link", attrs: { href: "https://example.com" } }] },
            { type: "text", text: "rel", marks: [{ type: "link", attrs: { href: "/blog/x" } }] },
            { type: "text", text: "proto", marks: [{ type: "link", attrs: { href: "//evil.com" } }] },
          ],
        },
      ],
    });
    const [para] = doc.content;
    const marks = (para.content ?? []).map((n) => n.marks?.[0]?.attrs?.href ?? null);
    assert.deepEqual(marks, [null, "https://example.com", "/blog/x", null]);
    assert.equal(para.content?.[1].marks?.[0].attrs?.rel, "noopener noreferrer");
  });

  it("rejects images with unsafe src and clamps heading levels", () => {
    const doc = sanitizeDoc({
      type: "doc",
      content: [
        { type: "image", attrs: { src: "data:text/html,<script>" } },
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "H" }] },
        { type: "heading", attrs: { level: 9 }, content: [{ type: "text", text: "H" }] },
      ],
    });
    assert.equal(doc.content.length, 2);
    assert.equal(doc.content[0].attrs?.level, 2);
    assert.equal(doc.content[1].attrs?.level, 4);
  });

  it("returns an empty document for junk input", () => {
    assert.deepEqual(sanitizeDoc(null), EMPTY_DOC);
    assert.deepEqual(sanitizeDoc({ type: "nope" }), EMPTY_DOC);
    assert.equal(isEmptyDoc(sanitizeDoc("x")), true);
  });
});

describe("markdown-lite", () => {
  it("produces headings, lists, quotes and inline marks", () => {
    const doc = md(`
## Title

Para with **bold** and a [link](/x).

- one
- two

1. first
2. second

> quoted
`);
    const types = doc.content.map((n) => n.type);
    assert.deepEqual(types, ["heading", "paragraph", "bulletList", "orderedList", "blockquote"]);
    assert.deepEqual(extractHeadings(doc), [{ level: 2, text: "Title" }]);
    assert.match(docToPlainText(doc), /Para with bold and a link/);
    const para = doc.content[1];
    assert.equal(para.content?.[1].marks?.[0].type, "bold");
    assert.equal(para.content?.[3].marks?.[0].attrs?.href, "/x");
  });
});
