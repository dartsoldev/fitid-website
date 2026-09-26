import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FlowNode {
  label: string;
  caption?: string;
  emphasis?: boolean;
}

interface FlowDiagramProps {
  nodes: FlowNode[];
  className?: string;
  /** Screen-reader description of the flow */
  label: string;
}

/**
 * Horizontal (desktop) / vertical (mobile) architecture flow.
 * Pure markup — no client JS.
 */
export function FlowDiagram({ nodes, className, label }: FlowDiagramProps) {
  return (
    <ol
      aria-label={label}
      className={cn(
        "flex flex-col items-stretch gap-2 rounded-2xl border border-line bg-surface p-4 sm:p-6 lg:flex-row lg:items-center lg:gap-3",
        className,
      )}
    >
      {nodes.map((node, index) => (
        <li key={node.label} className="contents">
          <div
            className={cn(
              "flex flex-1 flex-col items-start justify-center rounded-xl border px-4 py-3.5 lg:items-center lg:text-center",
              node.emphasis
                ? "border-primary-500 bg-primary-500 text-white"
                : "border-line bg-white text-ink",
            )}
          >
            <span className="text-[15px] font-semibold">{node.label}</span>
            {node.caption ? (
              <span className={cn("mt-0.5 text-xs", node.emphasis ? "text-primary-100" : "text-muted")}>
                {node.caption}
              </span>
            ) : null}
          </div>
          {index < nodes.length - 1 ? (
            <ArrowRight
              aria-hidden="true"
              className="mx-auto size-4 shrink-0 rotate-90 text-muted lg:mx-0 lg:rotate-0"
            />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
