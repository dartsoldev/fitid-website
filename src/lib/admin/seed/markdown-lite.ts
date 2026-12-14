import type { RichDoc, RichMark, RichNode } from "@/lib/content/schema";

/**
 * Tiny markdown subset → rich document, used only for seed content so
 * articles can be authored as readable strings. Supports:
 *   ## / ### / #### headings, paragraphs, "- " bullets, "1. " numbered,
 *   "> " quotes, **bold**, *italic*, `code`, [text](href).
 * Not used at runtime for user content (the editor stores JSON directly).
 */

function inline(text: string): RichNode[] {
  const nodes: RichNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  for (const match of text.matchAll(re)) {
    const idx = match.index ?? 0;
    if (idx > last) nodes.push({ type: "text", text: text.slice(last, idx) });
    const token = match[0];
    if (token.startsWith("**")) nodes.push({ type: "text", text: token.slice(2, -2), marks: [{ type: "bold" }] });
    else if (token.startsWith("`")) nodes.push({ type: "text", text: token.slice(1, -1), marks: [{ type: "code" }] });
    else if (token.startsWith("*")) nodes.push({ type: "text", text: token.slice(1, -1), marks: [{ type: "italic" }] });
    else {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        const href = m[2];
        const external = /^https?:\/\//i.test(href);
        const mark: RichMark = { type: "link", attrs: { href, target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null } };
        nodes.push({ type: "text", text: m[1], marks: [mark] });
      }
    }
    last = idx + token.length;
  }
  if (last < text.length) nodes.push({ type: "text", text: text.slice(last) });
  return nodes.length ? nodes : [{ type: "text", text }];
}

const para = (text: string): RichNode => ({ type: "paragraph", content: inline(text.trim()) });

export function md(source: string): RichDoc {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const content: RichNode[] = [];
  let i = 0;

  const flushParagraph = (buffer: string[]) => {
    if (buffer.length) content.push(para(buffer.join(" ")));
    buffer.length = 0;
  };

  const buffer: string[] = [];
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph(buffer);
      i++;
      continue;
    }
    const heading = /^(#{2,4})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushParagraph(buffer);
      content.push({ type: "heading", attrs: { level: heading[1].length as 2 | 3 | 4 }, content: inline(heading[2]) });
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      flushParagraph(buffer);
      const ordered = /^\d+\.\s+/.test(trimmed);
      const items: RichNode[] = [];
      while (i < lines.length) {
        const l = lines[i].trim();
        const m = ordered ? /^\d+\.\s+(.*)$/.exec(l) : /^[-*]\s+(.*)$/.exec(l);
        if (!m) break;
        items.push({ type: "listItem", content: [para(m[1])] });
        i++;
      }
      content.push({ type: ordered ? "orderedList" : "bulletList", attrs: ordered ? { start: 1 } : undefined, content: items });
      continue;
    }
    // Simple tables: a "| a | b |" header row, a "|---|---|" line, then rows.
    if (trimmed.startsWith("|") && /^\|[\s:|-]+\|$/.test(lines[i + 1]?.trim() ?? "")) {
      flushParagraph(buffer);
      const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      const cell = (type: "tableHeader" | "tableCell", text: string): RichNode => ({
        type,
        attrs: { colspan: 1, rowspan: 1 },
        content: [para(text)],
      });
      const rows: RichNode[] = [{ type: "tableRow", content: cells(trimmed).map((text) => cell("tableHeader", text)) }];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push({ type: "tableRow", content: cells(lines[i]).map((text) => cell("tableCell", text)) });
        i++;
      }
      content.push({ type: "table", content: rows });
      continue;
    }
    if (trimmed.startsWith("> ")) {
      flushParagraph(buffer);
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      content.push({ type: "blockquote", content: [para(quoteLines.join(" "))] });
      continue;
    }
    buffer.push(trimmed);
    i++;
  }
  flushParagraph(buffer);
  return { type: "doc", content };
}
