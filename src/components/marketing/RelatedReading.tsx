import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import type { ReadingLink } from "@/constants/related-reading";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface RelatedReadingProps {
  items: ReadingLink[];
  tone?: "white" | "surface";
  title?: string;
}

/** Curated links from a marketing page to the articles that answer its open questions. */
export function RelatedReading({ items, tone = "white", title = "Related reading" }: RelatedReadingProps) {
  if (items.length === 0) return null;
  return (
    <Section tone={tone} spacing="compact" ariaLabelledBy="related-reading-title">
      <SectionHeading id="related-reading-title" eyebrow="From the blog" title={title} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.slug}>
            <Link
              href={routes.blogPost(item.slug)}
              className="group flex h-full items-start justify-between gap-4 rounded-xl border border-line bg-white p-5 transition-colors hover:border-primary-200"
            >
              <span>
                <span className="block text-[15px] font-semibold text-ink group-hover:text-primary-500">{item.title}</span>
                <span className="mt-1 block text-sm text-muted">{item.note}</span>
              </span>
              <ArrowRight className="mt-1 size-4 shrink-0 text-muted group-hover:text-primary-500" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
