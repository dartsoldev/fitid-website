import type { Metadata } from "next";
import { routes } from "@/constants/routes";
import { faqSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { convertTables, regionLabels } from "@/lib/size/convert";
import type { FaqItem } from "@/types/product";
import { CtaBand } from "@/components/marketing/CtaBand";
import { FaqList } from "@/components/marketing/FaqList";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { PageHero } from "@/components/marketing/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SizeConverter } from "@/components/size/SizeConverter";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = createMetadata({
  title: "US, UK and EU Clothing Size Converter",
  description: "Convert US, UK, EU and Italian clothing sizes for women and men: dresses, jackets, trousers and shirts. Free, with full size charts.",
  path: routes.sizeConverter,
  keywords: ["us vs uk sizes", "us vs uk sizes clothes", "uk to us size converter", "eu to us clothing size", "international size chart"],
});

const faq: FaqItem[] = [
  {
    question: "What is a US size 6 in the UK and Europe?",
    answer: "For women's clothing, a US 6 is usually a UK 10, an EU 38 and an Italian 42.",
  },
  {
    question: "Are US and UK men's sizes the same?",
    answer:
      "Yes for jackets, trousers and shirt collars: both countries use inches, so a US 40 jacket is a UK 40. Letter sizes such as M or L are not a standard and depend on the brand.",
  },
  {
    question: "What is a UK size 12 in the US?",
    answer: "For women's clothing, a UK 12 is usually a US 8, an EU 40 and an Italian 44. Take 4 away from the UK size to get the US size.",
  },
  {
    question: "Why does my converted size not fit?",
    answer:
      "A conversion only translates the label. Brands cut their clothes differently, so the same label can fit a size up or down. Compare your chest, waist and hips with the brand's own size chart before you order.",
  },
];

export default function SizeConverterPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <PageHero
        eyebrow="Free tool"
        title="US, UK and EU clothing size converter"
        description="Shopping from another country? Pick the size you know and see it everywhere else."
        breadcrumbs={[{ name: "Size Converter", path: routes.sizeConverter }]}
      />

      <Section ariaLabelledBy="converter-title" spacing="compact">
        <h2 id="converter-title" className="sr-only">
          Convert a size
        </h2>
        <SizeConverter />
        <HonestyNote className="mt-6" title="Use it as a starting point">
          These are the usual equivalents. Brands do not all follow them, and some differ by a whole size, so check the brand&apos;s own chart. If you do not
          know your size, our{" "}
          <a href={routes.sizeRecommendation} className="text-primary-500 underline underline-offset-2">
            four-question size quiz
          </a>{" "}
          gives you an estimate.
        </HonestyNote>
        <nav aria-label="Size converters for one direction" className="mt-6">
          <p className="text-sm font-semibold text-ink">Converting in one direction?</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {[
              { label: "UK to US sizes", href: routes.ukToUsSizes },
              { label: "US to UK sizes", href: routes.usToUkSizes },
              { label: "UK to EU sizes", href: routes.ukToEuSizes },
              { label: "EU to US sizes", href: routes.euToUsSizes },
              { label: "Jeans sizes", href: routes.jeansSizes },
              { label: "cm to inches", href: routes.cmToInches },
              { label: "Dress size calculator", href: routes.dressSizeCalculator },
              { label: "Shirt size calculator", href: routes.shirtSizeCalculator },
              { label: "Kids' size chart", href: routes.kidsSizeCalculator },
              { label: "Men's sizes", href: routes.mensSizes },
            ].map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-medium text-ink hover:border-primary-300 hover:text-primary-500">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Section tone="surface" ariaLabelledBy="charts-title">
        <SectionHeading id="charts-title" title="Full size charts" description="Every size in the converter, in one place." />
        <div className="mt-10 grid gap-8 lg:grid-cols-2 [&>*]:min-w-0">
          {convertTables.map((table) => (
            <div key={table.kind}>
              <h3 className="text-lg font-semibold text-ink">{table.label}</h3>
              <p className="mt-1 text-sm text-muted">{table.rule}</p>
              <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full text-center text-[15px] text-ink">
                  <caption className="sr-only">Size conversion for {table.about}</caption>
                  <thead className="bg-surface text-sm">
                    <tr>
                      {table.regions.map((region) => (
                        <th key={region} scope="col" className="px-3 py-2.5 font-semibold">
                          {regionLabels[region]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {table.rows.map((row) => (
                      <tr key={row.us}>
                        {table.regions.map((region) => (
                          <td key={region} className="px-3 py-2.5">
                            {row[region]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section ariaLabelledBy="converter-faq-title" containerSize="narrow">
        <SectionHeading id="converter-faq-title" title="Questions about international sizes" />
        <div className="mt-8">
          <FaqList items={faq} />
        </div>
        <p className="mt-6 text-[15px] text-muted">
          Read more:{" "}
          <a href={routes.blogPost("why-clothing-sizes-vary-between-brands")} className="text-primary-500 underline underline-offset-2">
            why sizes differ between brands
          </a>{" "}
          and{" "}
          <a href={routes.blogPost("how-to-measure-yourself-for-clothes")} className="text-primary-500 underline underline-offset-2">
            how to measure yourself
          </a>
          .
        </p>
      </Section>

      <CtaBand
        title="Know your size? See how it looks."
        description="Add one photo and see a garment on you, free for your first 2 try-ons."
        primary={{ label: "Try it free", href: routes.tryOn }}
        secondary={{ label: "Find my size", href: routes.sizeRecommendation }}
      />
    </>
  );
}
