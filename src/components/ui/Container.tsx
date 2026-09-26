import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  size?: "default" | "narrow" | "prose";
}

const sizes = {
  default: "max-w-7xl",
  narrow: "max-w-4xl",
  prose: "max-w-3xl",
};

export function Container({ children, className, as: Tag = "div", size = "default" }: ContainerProps) {
  return (
    <Tag className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", sizes[size], className)}>{children}</Tag>
  );
}
