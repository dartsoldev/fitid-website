import { cn } from "@/lib/utils";

export interface Step {
  title: string;
  description: string;
}

interface StepListProps {
  steps: Step[];
  /** Horizontal on desktop (home) or vertical timeline (detail pages) */
  layout?: "grid" | "timeline";
  className?: string;
}

export function StepList({ steps, layout = "grid", className }: StepListProps) {
  if (layout === "timeline") {
    return (
      <ol className={cn("relative space-y-10 border-l border-line pl-8 sm:pl-10", className)}>
        {steps.map((step, index) => (
          <li key={step.title} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[calc(2rem+1px)] top-0 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border border-primary-200 bg-primary-50 text-sm font-semibold text-primary-500 sm:-left-[calc(2.5rem+1px)]"
            >
              {index + 1}
            </span>
            <h3 className="text-lg font-semibold text-ink sm:text-xl">{step.title}</h3>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className={cn("grid gap-6 sm:grid-cols-2 lg:gap-5", steps.length === 3 ? "lg:grid-cols-3" : steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-5", className)}>
      {steps.map((step, index) => (
        <li key={step.title} className="relative rounded-xl border border-line bg-white p-5 sm:p-6">
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary-500 text-sm font-semibold text-white">
            {index + 1}
          </span>
          <h3 className="mt-4 text-base font-semibold text-ink">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
