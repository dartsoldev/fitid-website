import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { integrations } from "@/constants/integrations";
import type { Integration } from "@/types/product";
import { StatusBadge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface IntegrationStatusListProps {
  items?: Integration[];
  className?: string;
}

/** Honest availability table used on Integrations and Home. */
export function IntegrationStatusList({ items = integrations, className }: IntegrationStatusListProps) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((item) => (
        <li key={item.slug}>
          <Link
            href={item.href}
            className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-colors hover:border-primary-200 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[17px] font-semibold text-ink">{item.name}</h3>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 shrink-0 text-muted transition-colors group-hover:text-primary-500"
              />
            </div>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{item.summary}</p>
            <div className="mt-4">
              <StatusBadge status={item.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
