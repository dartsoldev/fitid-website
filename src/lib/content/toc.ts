import { slugify } from "@/lib/utils";
import { nodeText, type RichDoc } from "./schema";

export interface TocEntry {
  id: string;
  text: string;
  level: number;
}

/**
 * Deterministic heading ids for anchors + table of contents.
 * The renderer and the TOC both call this, so ids always agree.
 */
export function headingIds(doc: RichDoc): { ids: Map<number, string>; toc: TocEntry[] } {
  const seen = new Map<string, number>();
  const ids = new Map<number, string>();
  const toc: TocEntry[] = [];
  doc.content.forEach((node, index) => {
    if (node.type !== "heading") return;
    const text = nodeText(node).trim();
    if (!text) return;
    const base = slugify(text) || `section-${index}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    ids.set(index, id);
    toc.push({ id, text, level: Number(node.attrs?.level ?? 2) });
  });
  return { ids, toc };
}

/** Longer articles get a table of contents; short ones don't need one. */
export const TOC_MIN_HEADINGS = 4;
