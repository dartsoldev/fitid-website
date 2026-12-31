import type { Metadata } from "next";
import { Ruler, Shirt, StretchHorizontal, Users } from "lucide-react";
import { relatedReading } from "@/constants/related-reading";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import type { FaqItem } from "@/types/product";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { PageHero } from "@/components/marketing/PageHero";
import { RelatedReading } from "@/components/marketing/RelatedReading";
import { StepList, type Step } from "@/components/marketing/StepList";
import { JsonLd } from "@/components/seo/JsonLd";
import { SizeChartGenerator } from "@/components/size/SizeChartGenerator";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "Free Size Chart Generator for Clothing",
  description:
    "Make a clothing size chart in inches and cm. Fill every size from one, check for mistakes, then copy the HTML or download a picture. Free, no sign-up.",
  path: routes.sizeChartGenerator,
  keywords: ["size chart generator", "size chart maker", "free size chart maker", "clothing size chart generator", "size chart template"],
});

const publish: Step[] = [
  {
    title: "Shopify",
    description:
      "Press 'Copy HTML for my store'. In your Shopify admin open a product, find the Description box and choose the button that shows its HTML code. Paste at the end and save. For all products at once, paste it into one Size guide page and link to that page.",
  },
  {
    title: "WooCommerce and WordPress",
    description: "Open the product and switch the description from Visual to Text (or Code). Paste the HTML and update the product. On a normal page, add a Custom HTML block and paste it there.",
  },
  {
    title: "Etsy, Amazon and other marketplaces",
    description: "Many marketplaces do not allow your own HTML. Press 'Download picture' and add the size chart as one of your product photos. Check the marketplace's photo rules first.",
  },
];

const tips = [
  { icon: Ruler, title: "Use your own numbers", description: "Measure your own samples. Another brand's chart describes another brand's clothes, even when the size names match." },
  { icon: Users, title: "Say what you measured", description: "Body measurements and clothing measurements can be several inches apart. Write which one it is under the chart." },
  { icon: StretchHorizontal, title: "Give a range", description: "'34 to 37' helps more than '35.5'. Start each size where the last one ends, so nobody falls between two sizes." },
  { icon: Shirt, title: "One chart for each fit", description: "A slim shirt and a wide hoodie need different charts. One chart for the whole store will be wrong for some items." },
];

const faq: FaqItem[] = [
  {
    question: "Is this size chart generator free?",
    answer: "Yes. You can copy the HTML and download the picture or the Excel file without an account. There is no watermark, and you can make as many charts as you like.",
  },
  {
    question: "Can I use the example numbers in my store?",
    answer: "Please do not. They only show how a chart looks. They are not a standard, and they were not measured on your clothes. Replace every number with your own.",
  },
  {
    question: "How do I fill in all sizes from one sample?",
    answer:
      "Type the numbers for the size you measured, choose it in the 'Fill the rest' box, and type how much each measurement grows per size. The tool works out the other sizes. Ask your factory for the growth numbers, which they call grading, and measure at least one more size to check.",
  },
  {
    question: "Should a size chart be in inches or centimeters?",
    answer:
      "US shoppers expect inches, and most other countries use centimeters. Showing both is the safest choice. The tool converts for you, to the nearest quarter inch or half centimeter.",
  },
  {
    question: "Is an HTML table or a picture better?",
    answer:
      "Use the HTML table on your own store. Search engines and screen readers can read it, and shoppers can zoom in without blur. Use the picture where you cannot paste HTML, such as on a marketplace or on Instagram.",
  },
  {
    question: "Can I paste a chart from Excel or Google Sheets?",
    answer: "Yes. Copy the cells, click the first size box here and paste. This replaces the example. If the first row starts with the word Size, it names the columns for you. The chart holds up to 20 sizes and 8 measurements.",
  },
  {
    question: "Do you save my size chart?",
    answer: "No. Everything happens in your browser, and your numbers are not sent to us. That also means they are gone when you close the page, so download the Excel file if you want to keep them.",
  },
];

const link = "text-primary-500 underline underline-offset-2";

export default function SizeChartGeneratorPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        className="[&>div]:pb-8 sm:[&>div]:pb-10 lg:[&>div]:pb-12"
        eyebrow="Free tool for clothing stores"
        title="Size chart generator"
        description="Make a clear size chart for your clothing, in inches and centimeters. Copy it into your store or download it as a picture. No sign-up and no watermark."
        breadcrumbs={[{ name: "Size Chart Generator", path: routes.sizeChartGenerator }]}
      />

      <Section spacing="compact" ariaLabelledBy="maker-title">
        <h2 id="maker-title" className="sr-only">
          Make your size chart
        </h2>
        <SizeChartGenerator />
      </Section>

      <Section tone="surface" ariaLabelledBy="publish-title">
        <SectionHeading
          id="publish-title"
          eyebrow="Use your chart"
          title="How to add the size chart to your store"
          description="Put it close to the size buttons. That is where shoppers stop and wonder."
        />
        <StepList steps={publish} layout="timeline" className="mt-10" />
      </Section>

      <Section ariaLabelledBy="tips-title">
        <SectionHeading id="tips-title" eyebrow="Before you publish" title="Four rules for a size chart people trust" />
        <FeatureGrid features={tips} columns={4} className="mt-10" />
        <p className="mt-8 text-[15px] leading-relaxed text-muted sm:text-base">
          Not sure where to put the tape? Our guide on{" "}
          <a href={routes.blogPost("how-to-make-a-size-chart-for-your-clothing-brand")} className={link}>
            how to make a size chart
          </a>{" "}
          shows how to measure your samples. Selling to other countries? The{" "}
          <a href={routes.sizeConverter} className={link}>
            US, UK and EU size converter
          </a>{" "}
          gives you the matching size names. Thinking about an app? See the{" "}
          <a href={routes.blogPost("best-size-chart-app-for-shopify")} className={link}>
            best size chart apps for Shopify
          </a>
          {" "}and the free way without one.
        </p>
      </Section>

      <Section tone="surface" ariaLabelledBy="chart-faq-title" containerSize="narrow">
        <SectionHeading id="chart-faq-title" title="Questions about making a size chart" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
      </Section>

      <RelatedReading items={relatedReading.sizeCharts} />

      <CtaBand
        title="Shoppers check the size. Then they ask how it looks."
        description="Add a 'See it on me' button next to your size chart. One line of code, free in early access."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "See the demo store", href: routes.demoStore }}
      />
    </>
  );
}
