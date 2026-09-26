import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Subtle raised surface vs. flat bordered surface */
  variant?: "bordered" | "flat" | "surface";
  padding?: "default" | "compact" | "none";
  as?: "div" | "article" | "li";
}

const variants = {
  bordered: "bg-white border border-line",
  flat: "bg-white",
  surface: "bg-surface",
};

const paddings = {
  default: "p-6 sm:p-7",
  compact: "p-5",
  none: "",
};

export function Card({ children, className, variant = "bordered", padding = "default", as: Tag = "div" }: CardProps) {
  return <Tag className={cn("rounded-xl", variants[variant], paddings[padding], className)}>{children}</Tag>;
}

/** Small icon tile used inside feature cards */
export function IconTile({ children, className, tone = "primary" }: { children: ReactNode; className?: string; tone?: "primary" | "neutral" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-lg",
        tone === "primary" ? "bg-primary-50 text-primary-500" : "bg-surface text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
