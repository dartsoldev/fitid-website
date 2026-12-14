import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chartRows, DEMO_STORE_NAME, demoProductPath, demoProducts, getDemoProduct } from "@/constants/demo-store";
import { routes } from "@/constants/routes";
import { serializeJsonLd } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";
import { DemoProductView } from "@/components/demo-store/DemoProductView";
import { DemoStoreFrame } from "@/components/demo-store/DemoStoreFrame";
import { CtaBand } from "@/components/marketing/CtaBand";
import { HonestyNote } from "@/components/marketing/HonestyNote";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Section } from "@/components/ui/Section";

export function generateStaticParams() {
  return demoProducts.map((product) => ({ slug: product.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/demo-store/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getDemoProduct(slug);
  if (!product) return {};
  return createMetadata({
    title: `${product.name}: Demo Store Product`,
    description: `A sample product page in the Tryonclick demo store. Press 'See it on me' to try the ${product.name} on your own photo.`,
    path: demoProductPath(product.slug),
    // Sample products are not real things to buy, so only the shop's front page is listed in search.
    noIndex: true,
  });
}

export default async function DemoProductPage({ params }: PageProps<"/demo-store/[slug]">) {
  const { slug } = await params;
  const product = getDemoProduct(slug);
  if (!product) notFound();

  const pairs = product.pairsWith.flatMap((pair) => getDemoProduct(pair) ?? []);
  const chart = chartRows(product.chart);

  return (
    <>
      <Section spacing="compact">
        <Breadcrumbs
          className="mb-6"
          items={[
            { name: "Demo store", path: routes.demoStore },
            { name: product.name, path: demoProductPath(product.slug) },
          ]}
        />
        <DemoStoreFrame>
          {/* The store's own size chart, in the form the Tryonclick widget reads (made on the install page). */}
          <script
            type="application/json"
            data-tryonclick-sizes=""
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(product.chart as unknown as Record<string, unknown>) }}
          />
          <DemoProductView key={product.slug} product={product} pairs={pairs} />

          <section aria-labelledby="size-chart-title" className="mt-12 border-t border-line pt-8">
            <h2 id="size-chart-title" className="text-lg font-semibold text-ink">
              Size chart
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full max-w-md text-left text-[15px]">
                <thead>
                  <tr className="border-b border-line text-ink">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Size
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      {chart.area} (cm)
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      {chart.area} (in)
                    </th>
                  </tr>
                </thead>
                <tbody className="text-muted">
                  {chart.rows.map((row) => (
                    <tr key={row.size} className="border-b border-line last:border-0">
                      <th scope="row" className="py-2 pr-4 font-medium text-ink">
                        {row.size}
                      </th>
                      <td className="py-2 pr-4">{row.cm}</td>
                      <td className="py-2">{row.inches}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </DemoStoreFrame>

        <HonestyNote className="mt-8" title="What you are looking at">
          {DEMO_STORE_NAME} is a sample shop. The blue &apos;See it on me&apos; button is the real Tryonclick button, added
          with one line of code. The product pictures are drawings, so results on a real store with real product photos
          look more natural. The picture shows how a garment may look, not whether a size fits.
        </HonestyNote>
      </Section>

      <CtaBand
        title="Want this on your store?"
        description="Paste one line into your product page. It works on Shopify, WooCommerce and any other website."
        primary={{ label: "Add it to my store", href: routes.install }}
        secondary={{ label: "Back to the demo store", href: routes.demoStore }}
      />
    </>
  );
}
