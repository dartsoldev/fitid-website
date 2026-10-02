import type { RichDoc, RichNode } from "./schema";

/**
 * Converts the PART 1 block format into the rich document model.
 * Used only by the seed script to migrate the original five articles.
 */
export type LegacyBlock =
  | { type: "heading"; level: 2 | 3; text: string; id?: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "callout"; title?: string; text: string }
  | { type: "table"; headers: string[]; rows: string[][] };

/** Minimal inline parser: **bold** → bold mark. */
export function inlineToNodes(text: string): RichNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part) =>
    part.startsWith("**") && part.endsWith("**")
      ? { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] }
      : { type: "text", text: part },
  );
}

const paragraph = (text: string): RichNode => ({ type: "paragraph", content: inlineToNodes(text) });

export function legacyBlocksToDoc(blocks: LegacyBlock[]): RichDoc {
  const content: RichNode[] = blocks.map((block): RichNode => {
    switch (block.type) {
      case "heading":
        return { type: "heading", attrs: { level: block.level }, content: [{ type: "text", text: block.text }] };
      case "paragraph":
        return paragraph(block.text);
      case "list":
        return {
          type: block.ordered ? "orderedList" : "bulletList",
          attrs: block.ordered ? { start: 1 } : undefined,
          content: block.items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
        };
      case "callout":
        return {
          type: "blockquote",
          content: [
            ...(block.title ? [{ type: "paragraph", content: [{ type: "text", text: block.title, marks: [{ type: "bold" as const }] }] }] : []),
            paragraph(block.text),
          ],
        };
      case "table":
        return {
          type: "table",
          content: [
            {
              type: "tableRow",
              content: block.headers.map((h) => ({ type: "tableHeader", attrs: { colspan: 1, rowspan: 1 }, content: [paragraph(h)] })),
            },
            ...block.rows.map((row) => ({
              type: "tableRow",
              content: row.map((cell) => ({ type: "tableCell", attrs: { colspan: 1, rowspan: 1 }, content: [paragraph(cell)] })),
            })),
          ],
        };
    }
  });
  return { type: "doc", content };
}
