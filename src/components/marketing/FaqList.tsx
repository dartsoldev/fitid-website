import { Plus } from "lucide-react";
import type { FaqItem } from "@/types/product";

/**
 * Native <details> accordion: keyboard-accessible, no client JS,
 * content is in the DOM for crawlers (which FAQPage schema requires).
 */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-medium text-ink marker:content-none [&::-webkit-details-marker]:hidden sm:text-lg">
            <span>{item.question}</span>
            <Plus
              aria-hidden="true"
              className="size-5 shrink-0 text-muted transition-transform group-open:rotate-45"
            />
          </summary>
          <p className="pb-5 pr-9 text-[15px] leading-relaxed text-muted sm:text-base">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
