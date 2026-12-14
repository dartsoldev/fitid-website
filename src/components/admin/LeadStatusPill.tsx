import type { LeadStatus } from "@/lib/repositories/leads";
import { cn } from "@/lib/utils";

const styles: Record<LeadStatus, string> = {
  new: "bg-primary-50 text-primary-600 border-primary-100",
  read: "bg-surface text-muted border-line",
  replied: "bg-green-50 text-success border-green-100",
  archived: "bg-surface text-muted border-line line-through",
};

export function LeadStatusPill({ status }: { status: LeadStatus }) {
  return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", styles[status])}>{status}</span>;
}
