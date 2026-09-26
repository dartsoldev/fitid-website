import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface HonestyNoteProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Consistent disclosure block used wherever we must distinguish a
 * visualization/recommendation from a guarantee.
 */
export function HonestyNote({ title = "Good to know", children, className }: HonestyNoteProps) {
  return (
    <aside
      className={cn(
        "flex gap-3 rounded-xl border border-primary-100 bg-primary-50/60 p-4 text-sm leading-relaxed text-ink sm:p-5 sm:text-[15px]",
        className,
      )}
    >
      <Info className="mt-0.5 size-5 shrink-0 text-primary-500" aria-hidden="true" />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-1 text-muted">{children}</div>
      </div>
    </aside>
  );
}
