import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

interface CtaBandProps {
  id?: string;
  title: string;
  description?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  tone?: "primary" | "ink" | "surface";
}

/** Reusable conversion band. Keep blog out of here by design. */
export function CtaBand({ id, title, description, primary, secondary, tone = "primary" }: CtaBandProps) {
  const inverted = tone !== "surface";
  return (
    <Section id={id} tone={tone} spacing="default" ariaLabelledBy={`${id ?? "cta"}-title`}>
      <div className="mx-auto max-w-3xl text-center">
        <h2
          id={`${id ?? "cta"}-title`}
          className={`text-3xl font-semibold tracking-tight sm:text-4xl ${inverted ? "text-white" : "text-ink"}`}
        >
          {title}
        </h2>
        {description ? (
          <p className={`mt-4 text-base sm:text-lg ${inverted ? "text-primary-100" : "text-muted"}`}>
            {description}
          </p>
        ) : null}
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Button
            href={primary.href}
            size="lg"
            variant={inverted ? "inverse" : "primary"}
            icon={<ArrowRight className="size-4" />}
          >
            {primary.label}
          </Button>
          {secondary ? (
            <Button
              href={secondary.href}
              size="lg"
              variant={inverted ? "ghost" : "secondary"}
              className={inverted ? "text-white hover:bg-white/10" : undefined}
            >
              {secondary.label}
            </Button>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
