import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import type { BreadcrumbEntry } from "@/lib/schema";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: BreadcrumbEntry[];
  /** Badge/status or CTA row */
  actions?: ReactNode;
  /** Optional right-hand visual on desktop */
  aside?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

/** Standard inner-page hero: breadcrumbs, H1, lede, optional actions. */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
  aside,
  align = "left",
  className,
}: PageHeroProps) {
  return (
    <div className={cn("border-b border-line bg-white", className)}>
      <Container className="pb-12 pt-8 sm:pb-16 sm:pt-10 lg:pb-20 lg:pt-12">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-6" /> : null}
        <div className={cn("grid gap-10", Boolean(aside) && "lg:grid-cols-12 lg:items-center")}>
          <div
            className={cn(
              "max-w-3xl",
              Boolean(aside) && "lg:col-span-7",
              align === "center" && "mx-auto text-center",
            )}
          >
            {eyebrow ? (
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-primary-500">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
              {title}
            </h1>
            {description ? (
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">{description}</p>
            ) : null}
            {actions ? (
              <div
                className={cn(
                  "mt-8 flex flex-col gap-3 sm:flex-row sm:items-center",
                  align === "center" && "justify-center",
                )}
              >
                {actions}
              </div>
            ) : null}
          </div>
          {aside ? <div className="lg:col-span-5">{aside}</div> : null}
        </div>
      </Container>
    </div>
  );
}
