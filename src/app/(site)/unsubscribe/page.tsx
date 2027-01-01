import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";
import { leadForUnsubscribe } from "@/lib/stores/leads";
import { UnsubscribeButton } from "@/components/stores/UnsubscribeButton";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = createMetadata({
  title: "Unsubscribe",
  description: "Stop emails a store sends you through Tryonclick.",
  path: "/unsubscribe",
  noIndex: true,
});

export const dynamic = "force-dynamic";

/** The unsubscribe link in "Email me this look" emails. */
export default async function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  const query = await searchParams;
  const leadId = typeof query.l === "string" ? query.l : "";
  const signature = typeof query.s === "string" ? query.s : "";
  const lead = await leadForUnsubscribe(leadId, signature).catch(() => null);

  return (
    <Section spacing="compact" containerSize="narrow">
      <div className="mx-auto max-w-lg">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Unsubscribe</h1>
        {!lead ? (
          <p className="mt-4 text-[15px] text-muted">This link is not valid or has expired. If you keep getting emails, please contact us.</p>
        ) : lead.done ? (
          <p className="mt-4 text-[15px] text-muted">You are already unsubscribed. {lead.storeName} will not send you more emails through Tryonclick.</p>
        ) : (
          <>
            <p className="mt-4 text-[15px] text-muted">
              Stop emails from <strong className="text-ink">{lead.storeName}</strong> that are sent through Tryonclick. Your try-on pictures are not
              affected.
            </p>
            <UnsubscribeButton leadId={leadId} signature={signature} storeName={lead.storeName} />
          </>
        )}
      </div>
    </Section>
  );
}
