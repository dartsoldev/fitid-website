import type { LucideIcon } from "lucide-react";
import { Card, IconTile } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface FeatureGridProps {
  features: Feature[];
  columns?: 2 | 3 | 4;
  variant?: "bordered" | "flat" | "surface";
  className?: string;
}

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

export function FeatureGrid({ features, columns = 3, variant = "bordered", className }: FeatureGridProps) {
  return (
    <ul className={cn("grid gap-4 sm:gap-5", columnClasses[columns], className)}>
      {features.map((feature) => {
        const Icon = feature.icon;
        return (
          <Card key={feature.title} as="li" variant={variant} className="flex flex-col">
            <IconTile>
              <Icon className="size-5" strokeWidth={1.75} />
            </IconTile>
            <h3 className="mt-4 text-[17px] font-semibold text-ink">{feature.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{feature.description}</p>
          </Card>
        );
      })}
    </ul>
  );
}
