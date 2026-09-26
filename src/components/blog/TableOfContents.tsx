import type { TocItem } from "@/types/blog";
import { cn } from "@/lib/utils";

/** Static, crawlable table of contents. Sticky on desktop, collapsible on mobile. */
export function TableOfContents({ items, className }: { items: TocItem[]; className?: string }) {
  if (items.length === 0) return null;

  const list = (
    <ol className="space-y-2 text-sm">
      {items.map((item) => (
        <li key={item.id} className={cn(item.level === 3 && "pl-4")}>
          <a href={`#${item.id}`} className="block py-0.5 text-muted hover:text-ink">
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav aria-label="Table of contents" className={className}>
      {/* Mobile: collapsible */}
      <details className="rounded-xl border border-line bg-surface p-4 lg:hidden">
        <summary className="cursor-pointer list-none text-sm font-semibold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
          In this article
        </summary>
        <div className="mt-3">{list}</div>
      </details>
      {/* Desktop: sticky sidebar */}
      <div className="hidden lg:block">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">In this article</p>
        {list}
      </div>
    </nav>
  );
}
