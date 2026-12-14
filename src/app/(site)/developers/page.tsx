import type { Metadata } from "next";
import { ArrowRight, Blocks, Braces, KeyRound, Webhook } from "lucide-react";
import { getIntegration } from "@/constants/integrations";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Developers: Try-On & Size Guidance API Preview",
  description:
    "Preview of the Tryonclick API: conceptual endpoints for virtual try-on and size guidance, the integration architecture and planned SDKs. Join the waitlist.",
  path: routes.developers,
  keywords: ["virtual try-on API", "size recommendation API", "fashion tech API", "try-on SDK"],
});

const principles = [
  { icon: KeyRound, title: "Consent-scoped tokens", description: "Shoppers grant a store access to their Tryonclick profile; the store receives a scoped token, never raw photos." },
  { icon: Braces, title: "Plain JSON, REST", description: "Predictable resources, idempotent creates, and versioned paths so integrations don't break." },
  { icon: Webhook, title: "Async by design", description: "Try-on generation takes seconds. Poll the job or receive a webhook when the result is ready." },
  { icon: Blocks, title: "SDKs on the same API", description: "Platform plugins and future SDKs are thin layers over the public API — no hidden capabilities." },
];

const requestSnippet = `POST /v1/tryons
Authorization: Bearer <merchant_api_key>
Content-Type: application/json

{
  "tryonclick_token": "try_scoped_token_from_shopper",
  "garment": {
    "sku": "DRS-0142",
    "image_url": "https://cdn.example.com/dress-0142.jpg",
    "category": "dress"
  },
  "webhook_url": "https://example.com/webhooks/tryonclick"
}`;

const responseSnippet = `HTTP/1.1 202 Accepted

{
  "id": "tryon_01J...",
  "status": "processing",
  "created_at": "2026-09-26T10:12:04Z",
  "result": null
}`;

const sizeSnippet = `POST /v1/size-guidance

{
  "tryonclick_token": "try_scoped_token_from_shopper",
  "garment": { "sku": "DRS-0142", "category": "dress" },
  "size_chart_id": "chart_dresses_2026"
}

→ 200 OK
{
  "recommended": "M",
  "alternatives": ["S", "L"],
  "confidence": "medium",
  "reasoning": [
    { "measurement": "bust", "shopper_cm": 92, "size_range_cm": [90, 95] },
    { "measurement": "waist", "shopper_cm": 74, "size_range_cm": [72, 77] }
  ]
}`;

export default function DevelopersPage() {
  const api = getIntegration("merchant-api");

  return (
    <>
      <PageHero
        eyebrow="Developers"
        title="Fit as an API"
        description="Tryonclick is built API-first. Send a garment and a shopper's consented Tryonclick token; receive a virtual try-on and size guidance. Platform plugins and SDKs sit on top of the same interface."
        breadcrumbs={[{ name: "Developers", path: routes.developers }]}
        actions={
          <>
            <Button href="#waitlist" size="lg" icon={<ArrowRight className="size-4" />}>
              Join developer waitlist
            </Button>
            {api ? <StatusBadge status={api.status} className="sm:ml-2" /> : null}
          </>
        }
      />

      <Section ariaLabelledBy="arch-title">
        <SectionHeading
          id="arch-title"
          eyebrow="Architecture"
          title="How a request flows"
          description="Your backend calls Tryonclick with a scoped shopper token. Tryonclick orchestrates generation and returns a result you can render on the product page."
        />
        <div className="mt-10">
          <FlowDiagram
            label="API architecture"
            nodes={[
              { label: "Merchant", caption: "Your backend or plugin" },
              { label: "Tryonclick API", caption: "Auth, consent, orchestration", emphasis: true },
              { label: "Try-on provider", caption: "Generation" },
              { label: "Result", caption: "Image + size guidance" },
            ]}
          />
        </div>
        <FeatureGrid features={principles} columns={4} className="mt-10" />
      </Section>

      <Section tone="surface" ariaLabelledBy="api-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="api-title"
            eyebrow="Conceptual API"
            title="What the endpoints will look like"
            description="These examples show the intended shape of the API. They are a design preview — the endpoints are not yet deployed and may change before release."
          />
          <Badge tone="warning" className="shrink-0">
            Preview — not yet available
          </Badge>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <CodeBlock title="Create a try-on" code={requestSnippet} />
          <CodeBlock title="Response (async job)" code={responseSnippet} />
        </div>
        <div className="mt-6">
          <CodeBlock title="Size guidance" code={sizeSnippet} />
        </div>
      </Section>

      <Section ariaLabelledBy="roadmap-title">
        <SectionHeading
          id="roadmap-title"
          eyebrow="Integration surface"
          title="Planned ways to integrate"
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "REST API", status: "in-development", body: "Direct access for custom storefronts and platforms." },
            { name: "Shopify app", status: "planned", body: "Install from your admin; no code required." },
            { name: "WooCommerce plugin", status: "planned", body: "WordPress plugin connecting catalog and charts." },
            { name: "JavaScript SDK", status: "planned", body: "Embed the try-on and size widgets on any product page." },
          ].map((item) => (
            <li key={item.name} className="rounded-xl border border-line p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[17px] font-semibold text-ink">{item.name}</h3>
                <StatusBadge status={item.status as "in-development" | "planned"} />
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="waitlist" tone="surface" ariaLabelledBy="devwait-title" containerSize="narrow">
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-10">
          <SectionHeading
            id="devwait-title"
            title="Get early API access"
            description="Join the developer waitlist for sandbox keys and documentation when they are ready. A free developer tier is planned."
          />
          <WaitlistForm
            audience="developer"
            source="developers"
            contextLabel="What are you building?"
            contextPlaceholder="Custom storefront, marketplace, agency…"
            buttonLabel="Join developer waitlist"
            className="mt-6"
          />
        </div>
        <HonestyNote className="mt-6" title="No production endpoints yet">
          Nothing on this page is callable today. We publish the design early so integrators can plan; we&apos;ll announce
          sandbox availability to the waitlist first.
        </HonestyNote>
      </Section>
    </>
  );
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-line bg-ink">
      <div className="border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/60">{title}</div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-white/90 sm:p-5" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
