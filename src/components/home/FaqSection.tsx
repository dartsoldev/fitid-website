import Link from "next/link";
import { homeFaq } from "@/constants/faq";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { FaqList } from "@/components/marketing/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Visible FAQ + matching FAQPage schema (same content, nothing hidden). */
export function FaqSection() {
  return (
    <Section id="faq" tone="surface" ariaLabelledBy="faq-title">
      <JsonLd data={faqSchema(homeFaq)} />
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading
            id="faq-title"
            eyebrow="FAQ"
            title="Questions people ask before trying Tryonclick"
            description="Straight answers about what Tryonclick does, what it doesn't, and what happens to your data."
          />
        </div>
        <div className="lg:col-span-8">
          <FaqList items={homeFaq} />
          <p className="mt-6 text-[15px]">
            <Link href={routes.faq} className="font-medium text-primary-500 underline underline-offset-2">
              See all questions
            </Link>
          </p>
        </div>
      </div>
    </Section>
  );
}
