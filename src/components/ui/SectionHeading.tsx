import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
  /** Inverts colors for dark/primary sections */
  inverted?: boolean;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  as: Tag = "h2",
  className,
  inverted = false,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "mb-3 text-[13px] font-semibold uppercase tracking-[0.08em]",
            inverted ? "text-primary-200" : "text-primary-500",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <Tag
        id={id}
        className={cn(
          "font-semibold tracking-tight",
          Tag === "h1"
            ? "text-4xl leading-[1.1] sm:text-5xl"
            : "text-[1.75rem] leading-tight sm:text-3xl lg:text-4xl",
          inverted ? "text-white" : "text-ink",
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            inverted ? "text-primary-100" : "text-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
