import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container } from "./Container";

interface SectionProps {
  children: ReactNode;
  id?: string;
  className?: string;
  /** Background treatment */
  tone?: "white" | "surface" | "primary" | "ink";
  /** Vertical rhythm */
  spacing?: "default" | "compact" | "none";
  containerSize?: "default" | "narrow" | "prose";
  /** Accessible label reference — pass the heading id */
  ariaLabelledBy?: string;
}

const tones = {
  white: "bg-white",
  surface: "bg-surface",
  primary: "bg-primary-500 text-white",
  ink: "bg-ink text-white",
};

const spacings = {
  default: "py-16 sm:py-20 lg:py-24",
  compact: "py-10 sm:py-12 lg:py-16",
  none: "",
};

export function Section({
  children,
  id,
  className,
  tone = "white",
  spacing = "default",
  containerSize = "default",
  ariaLabelledBy,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(tones[tone], spacings[spacing], className)}
    >
      <Container size={containerSize}>{children}</Container>
    </section>
  );
}
