import Link from "next/link";
import type { ReactNode } from "react";
import type { PostStatus } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
  backHref,
  backLabel,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {backHref ? (
          <Link href={backHref} className="mb-2 inline-block text-sm text-muted hover:text-ink">
            ← {backLabel ?? "Back"}
          </Link>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted sm:text-[15px]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ children, className, title, description, actions }: { children: ReactNode; className?: string; title?: string; description?: string; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-xl border border-line bg-white", className)}>
      {title ? (
        <div className="flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
            {description ? <p className="mt-0.5 text-sm text-muted">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({ label, value, href, hint }: { label: string; value: number | string; href?: string; hint?: string }) {
  const body = (
    <>
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </>
  );
  const cls = "block rounded-xl border border-line bg-white p-5";
  return href ? (
    <Link href={href} className={cn(cls, "transition-colors hover:border-primary-200")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <p className="text-base font-medium text-ink">{title}</p>
      {description ? <p className="mx-auto mt-1 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

const statusStyles: Record<PostStatus | "active" | "invited" | "disabled", string> = {
  draft: "bg-surface text-muted border-line",
  scheduled: "bg-amber-50 text-amber-700 border-amber-100",
  published: "bg-green-50 text-success border-green-100",
  archived: "bg-surface text-muted border-line line-through",
  active: "bg-green-50 text-success border-green-100",
  invited: "bg-amber-50 text-amber-700 border-amber-100",
  disabled: "bg-red-50 text-error border-red-100",
};

export function StatusPill({ status, className }: { status: keyof typeof statusStyles; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", statusStyles[status], className)}>
      {status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination (link based — works with server-rendered lists)          */
/* ------------------------------------------------------------------ */

export function Pagination({ page, totalPages, total, pageSize, buildHref }: { page: number; totalPages: number; total: number; pageSize: number; buildHref: (page: number) => string }) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const linkCls = "inline-flex h-9 items-center rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:bg-surface";
  const disabledCls = "inline-flex h-9 items-center rounded-md border border-line bg-surface px-3 text-sm font-medium text-muted/60";
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? <Link href={buildHref(page - 1)} className={linkCls}>Previous</Link> : <span className={disabledCls}>Previous</span>}
        <span className="text-sm text-muted">
          Page {page} of {totalPages}
        </span>
        {page < totalPages ? <Link href={buildHref(page + 1)} className={linkCls}>Next</Link> : <span className={disabledCls}>Next</span>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tables                                                              */
/* ------------------------------------------------------------------ */

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-line bg-white", className)}>
      <table className="w-full min-w-[640px] text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th scope="col" className={cn("border-b border-line bg-surface px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.06em] text-muted", className)}>{children}</th>;
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("border-b border-line px-4 py-3 align-middle text-ink", className)}>{children}</td>;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}
