/**
 * Structured rich-text content model (ProseMirror/Tiptap JSON).
 *
 * Content is stored as a JSON document, never as HTML. `sanitizeDoc`
 * rebuilds the tree from an allow-list of node types, marks and attributes,
 * so anything unexpected (scripts, event handlers, unknown nodes, javascript:
 * URLs) is dropped before it reaches the database. The public renderer only
 * understands these same node types, so nothing executable can be rendered.
 */

export type MarkType = "bold" | "italic" | "underline" | "strike" | "code" | "link";

export interface RichMark {
  type: MarkType;
  attrs?: { href?: string; target?: string | null; rel?: string | null };
}

export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  marks?: RichMark[];
  text?: string;
}

export interface RichDoc {
  type: "doc";
  content: RichNode[];
}

export const EMPTY_DOC: RichDoc = { type: "doc", content: [{ type: "paragraph" }] };

const BLOCK_TYPES = new Set([
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "codeBlock",
  "image",
  "horizontalRule",
  "hardBreak",
  "table",
  "tableRow",
  "tableCell",
  "tableHeader",
  "text",
]);

const MARK_TYPES = new Set<MarkType>(["bold", "italic", "underline", "strike", "code", "link"]);

const MAX_DEPTH = 24;

export function isSafeUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  return /^(https?:\/\/|mailto:)/i.test(trimmed);
}

function sanitizeMarks(marks: unknown): RichMark[] | undefined {
  if (!Array.isArray(marks)) return undefined;
  const out: RichMark[] = [];
  for (const mark of marks) {
    if (!mark || typeof mark !== "object") continue;
    const type = (mark as { type?: unknown }).type;
    if (typeof type !== "string" || !MARK_TYPES.has(type as MarkType)) continue;
    if (type === "link") {
      const href = (mark as { attrs?: { href?: unknown } }).attrs?.href;
      if (!isSafeUrl(href)) continue;
      const external = /^https?:\/\//i.test(href);
      out.push({
        type: "link",
        attrs: { href: href.trim(), target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null },
      });
    } else {
      out.push({ type: type as MarkType });
    }
  }
  return out.length ? out : undefined;
}

function toInt(value: unknown, min: number, max: number): number | null {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function sanitizeNode(input: unknown, depth: number): RichNode | null {
  if (depth > MAX_DEPTH || !input || typeof input !== "object") return null;
  const node = input as RichNode;
  if (typeof node.type !== "string" || !BLOCK_TYPES.has(node.type)) return null;

  const out: RichNode = { type: node.type };

  switch (node.type) {
    case "text": {
      if (typeof node.text !== "string" || node.text.length === 0) return null;
      out.text = node.text;
      const marks = sanitizeMarks(node.marks);
      if (marks) out.marks = marks;
      return out;
    }
    case "heading": {
      const level = toInt(node.attrs?.level, 2, 4) ?? 2;
      out.attrs = { level };
      break;
    }
    case "codeBlock": {
      const language = node.attrs?.language;
      out.attrs = { language: typeof language === "string" ? language.slice(0, 32).replace(/[^a-z0-9+#-]/gi, "") : null };
      break;
    }
    case "image": {
      const src = node.attrs?.src;
      if (!isSafeUrl(src)) return null;
      const alt = node.attrs?.alt;
      const title = node.attrs?.title;
      out.attrs = {
        src: src.trim(),
        alt: typeof alt === "string" ? alt.slice(0, 500) : "",
        title: typeof title === "string" ? title.slice(0, 200) : null,
        width: toInt(node.attrs?.width, 1, 10000),
        height: toInt(node.attrs?.height, 1, 10000),
      };
      return out; // leaf
    }
    case "orderedList": {
      out.attrs = { start: toInt(node.attrs?.start, 1, 100000) ?? 1 };
      break;
    }
    case "tableCell":
    case "tableHeader": {
      out.attrs = {
        colspan: toInt(node.attrs?.colspan, 1, 20) ?? 1,
        rowspan: toInt(node.attrs?.rowspan, 1, 100) ?? 1,
      };
      break;
    }
    case "hardBreak":
    case "horizontalRule":
      return out; // leaf
    default:
      break;
  }

  if (Array.isArray(node.content)) {
    const children = node.content
      .map((child) => sanitizeNode(child, depth + 1))
      .filter((child): child is RichNode => child !== null);
    if (children.length) out.content = children;
  }
  return out;
}

/** Rebuild a document from the allow-list. Never throws; returns EMPTY_DOC for junk. */
export function sanitizeDoc(input: unknown): RichDoc {
  if (!input || typeof input !== "object") return EMPTY_DOC;
  const doc = input as { type?: unknown; content?: unknown };
  if (doc.type !== "doc" || !Array.isArray(doc.content)) return EMPTY_DOC;
  const content = doc.content
    .map((node) => sanitizeNode(node, 0))
    .filter((node): node is RichNode => node !== null && node.type !== "text");
  return { type: "doc", content: content.length ? content : EMPTY_DOC.content };
}

/* ------------------------------------------------------------------ */
/* Read helpers                                                        */
/* ------------------------------------------------------------------ */

export function nodeText(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? []).map(nodeText).join(node.type === "paragraph" || node.type === "heading" ? "" : " ");
}

export function docToPlainText(doc: RichDoc): string {
  return doc.content
    .map(nodeText)
    .join("\n")
    .replace(/\s+/g, " ")
    .trim();
}

export function isEmptyDoc(doc: RichDoc): boolean {
  return docToPlainText(doc).length === 0 && !doc.content.some((n) => n.type === "image");
}

export interface DocHeading {
  level: number;
  text: string;
}

export function extractHeadings(doc: RichDoc): DocHeading[] {
  return doc.content
    .filter((node) => node.type === "heading")
    .map((node) => ({ level: Number(node.attrs?.level ?? 2), text: nodeText(node).trim() }))
    .filter((h) => h.text.length > 0);
}

/** First non-empty paragraph — used for SEO "introduction" checks. */
export function firstParagraphText(doc: RichDoc): string {
  const para = doc.content.find((node) => node.type === "paragraph" && nodeText(node).trim().length > 0);
  return para ? nodeText(para).trim() : "";
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingTimeMinutes(doc: RichDoc): number {
  return Math.max(1, Math.round(countWords(docToPlainText(doc)) / 220));
}

