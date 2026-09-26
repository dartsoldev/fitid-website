import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { breadcrumbSchema, type BreadcrumbEntry } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { JsonLd } from "./JsonLd";

interface BreadcrumbsProps {
  /** Ordered trail. The last entry is the current page. */
  items: BreadcrumbEntry[];
  className?: string;
  /** Set false when the page already emits BreadcrumbList schema. */
  withSchema?: boolean;
}

/** Visible breadcrumb trail + matching BreadcrumbList JSON-LD. */
export function Breadcrumbs({ items, className, withSchema = true }: BreadcrumbsProps) {
  const trail: BreadcrumbEntry[] = [{ name: "Home", path: "/" }, ...items];

  return (
    <>
      {withSchema ? <JsonLd data={breadcrumbSchema(trail)} /> : null}
      <nav aria-label="Breadcrumb" className={cn("text-sm text-muted", className)}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {trail.map((item, index) => {
            const isLast = index === trail.length - 1;
            return (
              <li key={item.path} className="flex items-center gap-1.5">
                {index > 0 ? (
                  <ChevronRight aria-hidden="true" className="size-3.5 text-line" strokeWidth={2.5} />
                ) : null}
                {isLast ? (
                  <span aria-current="page" className="text-ink line-clamp-1">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="rounded-sm hover:text-ink">
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
