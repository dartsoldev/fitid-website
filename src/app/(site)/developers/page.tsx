import type { Metadata } from "next";
import { ArrowRight, Braces, Coins, FlaskConical, KeyRound } from "lucide-react";
import { API_BASE, apiErrors, sizeReply, sizeRequest, tryOnFields, tryOnReply, tryOnSamples } from "@/constants/api-docs";
import { getIntegration } from "@/constants/integrations";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { API_LIMITS } from "@/lib/developer/rules";
import { createMetadata } from "@/lib/seo";
import { CodeTabs } from "@/components/developers/CodeTabs";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { FlowDiagram } from "@/components/marketing/FlowDiagram";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Virtual Try-On API for Clothes, With Size API",
  description:
    "Add virtual try-on and size guidance to your own site or app with a simple REST API. Free test keys, plain JSON, and examples in curl, Node.js and Python.",
  path: routes.developers,
  keywords: ["virtual try-on API", "size recommendation API", "fashion tech API", "clothes try-on API"],
});

const basics = [
  { icon: FlaskConical, title: "Test for free", description: "A test key returns a sample picture. It costs nothing and never uses the AI." },
  { icon: Coins, title: "One credit, one picture", description: `New accounts get ${SIGNUP_BONUS_CREDITS} free credits. A failed picture gives its credit back.` },
  { icon: KeyRound, title: "Keep keys secret", description: "Call the API from your server. Never put a key in a web page or a mobile app." },
  { icon: Braces, title: "Plain REST", description: "Send a form or JSON, get JSON back. Every error has the same shape." },
];

const th = "px-4 py-2.5 text-left font-semibold text-ink";
const td = "px-4 py-3 align-top text-muted";

export default function DevelopersPage() {
  const api = getIntegration("merchant-api");

  return (
    <>
      <PageHero
        eyebrow="Developers"
        title="Virtual try-on and size API"
        description="Send a photo of a person and a product picture. Get back a picture of that person wearing it. A second call suggests a size."
        breadcrumbs={[{ name: "Developers", path: routes.developers }]}
        actions={
          <>
            <Button href={routes.dashboardDevelopers} size="lg" icon={<ArrowRight className="size-4" />}>
              Get a free test key
            </Button>
            {api ? <StatusBadge status={api.status} className="sm:ml-2" /> : null}
          </>
        }
      />

      <Section ariaLabelledBy="flow-title">
        <SectionHeading id="flow-title" eyebrow="How it works" title="Start, wait, show" description="A picture takes a while to make, so you start it first and then ask if it is ready." />
        <div className="mt-10">
          <FlowDiagram
            label="API steps"
            nodes={[
              { label: "Your server", caption: "Sends two images" },
              { label: "Tryonclick API", caption: "Replies with an id", emphasis: true },
              { label: "Your server", caption: "Asks every 2 seconds" },
              { label: "Picture", caption: "Ready to show" },
            ]}
          />
        </div>
        <FeatureGrid features={basics} columns={4} className="mt-10" />
      </Section>

      <Section id="try-on" tone="surface" ariaLabelledBy="tryon-title">
        <SectionHeading
          id="tryon-title"
          eyebrow="Try-on"
          title="Make a picture"
          description="Put your key in TRYONCLICK_KEY, change the two images, and run one of these."
        />
        <div className="mt-8 grid gap-6 [&>*]:min-w-0">
          <CodeTabs title="Make a try-on" samples={tryOnSamples} />
          <div className="overflow-x-auto rounded-xl border border-line bg-white" tabIndex={0} role="region" aria-label="Request fields">
            <table className="w-full min-w-[560px] text-[15px]">
              <thead className="border-b border-line">
                <tr>
                  <th scope="col" className={th}>Field</th>
                  <th scope="col" className={th}>Needed?</th>
                  <th scope="col" className={th}>What to send</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tryOnFields.map((field) => (
                  <tr key={field.name}>
                    <th scope="row" className="px-4 py-3 text-left align-top font-mono text-[13px] font-medium text-ink">{field.name}</th>
                    <td className={`${td} whitespace-nowrap`}>{field.need}</td>
                    <td className={td}>{field.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CodeTabs title="Reply when it is ready" samples={[{ label: "JSON", code: tryOnReply }]} />
        </div>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
          <li>The status is processing, completed or failed.</li>
          <li>Send a form or JSON. One request can be up to 4.5 MB, so use a form or links for large images.</li>
          <li>Save the picture: the link works for {API_LIMITS.resultDays} days and needs your key.</li>
          <li>
            Send an <code className="text-ink">Idempotency-Key</code> header (any unique text) to retry safely. The same key returns the first picture
            and does not use a second credit.
          </li>
        </ul>
      </Section>

      <Section id="size" ariaLabelledBy="size-title">
        <SectionHeading
          id="size-title"
          eyebrow="Size"
          title="Suggest a size"
          description="Send height, weight and your own size chart in centimetres. Without a chart we use a general one. This call is free, and we do not store what you send."
        />
        <div className="mt-8 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <CodeTabs title="Ask for a size" samples={[{ label: "curl", code: sizeRequest }]} />
          <CodeTabs title="Reply" samples={[{ label: "JSON", code: sizeReply }]} />
        </div>
        <HonestyNote className="mt-6" title="It is an estimate">
          The size comes from a formula that uses height and weight, not from the photo. Show it as a suggestion, not a promise.
        </HonestyNote>
      </Section>

      <Section id="errors" tone="surface" ariaLabelledBy="errors-title">
        <SectionHeading
          id="errors-title"
          eyebrow="Errors and limits"
          title="When something goes wrong"
          description={`You can start ${API_LIMITS.startsPerMinute} pictures a minute and make ${API_LIMITS.requestsPerMinute} requests a minute. To check a key and your credits, call GET ${API_BASE}/me.`}
        />
        <div className="mt-8 grid gap-6 [&>*]:min-w-0">
          <CodeTabs title="Every error looks like this" samples={[{ label: "JSON", code: `{ "error": { "code": "no_credits", "message": "This account has no credits left. ..." } }` }]} />
          <div className="overflow-x-auto rounded-xl border border-line bg-white" tabIndex={0} role="region" aria-label="Error codes">
            <table className="w-full min-w-[560px] text-[15px]">
              <thead className="border-b border-line">
                <tr>
                  <th scope="col" className={th}>Status</th>
                  <th scope="col" className={th}>Code</th>
                  <th scope="col" className={th}>Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {apiErrors.map((error) => (
                  <tr key={error.code}>
                    <td className={td}>{error.status}</td>
                    <th scope="row" className="px-4 py-3 text-left align-top font-mono text-[13px] font-medium text-ink">{error.code}</th>
                    <td className={td}>{error.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

      <Section id="waitlist" ariaLabelledBy="devwait-title" containerSize="narrow">
        <HonestyNote title="This is a beta">
          Pictures usually take 10 to 25 seconds, and longer after a quiet time. There is a shared daily limit while we grow. Only send photos of people
          who agreed to it. Want no code at all? Use the <a href={routes.install} className="text-primary-500 underline underline-offset-2">store button</a> instead.
        </HonestyNote>
        <div className="mt-6 rounded-2xl border border-line bg-white p-6 sm:p-10">
          <SectionHeading id="devwait-title" title="Hear about API changes" description="Leave your email and we will tell you about new features and changes, such as webhooks and higher limits." />
          <WaitlistForm
            audience="developer"
            source="developers"
            contextLabel="What are you building?"
            contextPlaceholder="Custom storefront, marketplace, agency…"
            buttonLabel="Keep me posted"
            className="mt-6"
          />
        </div>
      </Section>
    </>
  );
}
