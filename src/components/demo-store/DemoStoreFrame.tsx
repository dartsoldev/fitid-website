import Link from "next/link";
import type { ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import { DEMO_STORE_NAME } from "@/constants/demo-store";
import { routes } from "@/constants/routes";

/** The sample shop's own look: a notice strip, a shop header, then the shop's content. */
export function DemoStoreFrame({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_12px_40px_-24px_rgba(17,24,39,0.35)]">
      <p className="bg-ink px-4 py-2 text-center text-[13px] text-white">
        This is a demo store made by Tryonclick. Nothing here is for sale.
      </p>
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-8">
        <Link href={routes.demoStore} className="rounded-sm text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          {DEMO_STORE_NAME}
        </Link>
        <div className="flex items-center gap-5 text-sm text-muted">
          <Link href={routes.demoStore} className="rounded-sm hover:text-ink">
            All products
          </Link>
          <span className="inline-flex items-center gap-1.5" aria-label="Shopping bag, empty">
            <ShoppingBag className="size-4" aria-hidden="true" />0
          </span>
        </div>
      </div>
      <div className="px-5 py-8 sm:px-8 sm:py-10">{children}</div>
    </div>
  );
}
