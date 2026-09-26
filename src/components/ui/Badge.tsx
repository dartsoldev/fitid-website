import type { ReactNode } from "react";
import { statusLabels } from "@/constants/integrations";
import type { ProductStatus } from "@/types/product";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "primary" | "success" | "warning";

interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

const tones: Record<Tone, string> = {
  neutral: "bg-surface text-muted border-line",
  primary: "bg-primary-50 text-primary-500 border-primary-100",
  success: "bg-green-50 text-success border-green-100",
  warning: "bg-amber-50 text-amber-700 border-amber-100",
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statusTone: Record<ProductStatus, Tone> = {
  live: "success",
  beta: "primary",
  "in-development": "primary",
  "coming-soon": "neutral",
  planned: "neutral",
};

export function StatusBadge({ status, className }: { status: ProductStatus; className?: string }) {
  return (
    <Badge tone={statusTone[status]} className={className}>
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          status === "live" && "bg-success",
          (status === "beta" || status === "in-development") && "bg-primary-500",
          (status === "coming-soon" || status === "planned") && "bg-muted/60",
        )}
      />
      {statusLabels[status]}
    </Badge>
  );
}
