import { ArrowRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

const snippet = `POST /api/v1/tryons
Content-Type: application/json
Authorization: Bearer <your key>

{
  "person_image": "https://your-site.com/person.jpg",
  "garment_image": "https://your-shop.com/dress.jpg"
}`;

export function DevelopersSection() {
  return (
    <Section ariaLabelledBy="developers-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading
            id="developers-title"
            eyebrow="Developers"
            title="An API for try-on and size guidance"
            description="Send a photo and a product picture, and get back a picture of that person wearing it. Another call suggests a size. Test keys are free."
          />
          <Button href={routes.developers} variant="secondary" className="mt-8" icon={<ArrowRight className="size-4" />}>
            View Developers
          </Button>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-line bg-ink">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-xs text-white/60">request.http</span>
              <Badge tone="primary">Beta</Badge>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-white/90 sm:p-5" tabIndex={0}>
              <code>{snippet}</code>
            </pre>
          </div>
          <div className="mt-4">
            <FlowDiagram
              label="API request flow"
              nodes={[
                { label: "Your server" },
                { label: "Tryonclick API", emphasis: true },
                { label: "Picture and size" },
              ]}
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
