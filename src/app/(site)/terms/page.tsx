import type { Metadata } from "next";
import { formatAddress, siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = createMetadata({
  title: "Terms of Service",
  description:
    "The terms that govern use of the Tryonist website and app, including what virtual try-on and size guidance do and do not promise.",
  path: routes.terms,
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      path={routes.terms}
      updatedAt={siteConfig.legal.termsUpdated}
      intro="These terms govern your use of the Tryonist website and the Tryonist app. By using them you agree to these terms. If you are using Tryonist on behalf of a business, you confirm you have authority to bind that business."
      sections={[
        {
          id: "service",
          title: "1. The service",
          content: (
            <p>
              Tryonist provides a fit profile, AI-generated virtual try-on images and size guidance for clothing. Some
              features described on this website are labeled as planned, in development or coming soon; those are not
              yet available and are described for information only.
            </p>
          ),
        },
        {
          id: "accounts",
          title: "2. Accounts",
          content: (
            <ul>
              <li>You must be at least 16 years old to create a Tryonist profile.</li>
              <li>You are responsible for keeping your credentials secure and for activity under your account.</li>
              <li>You must provide accurate information and only upload photos of yourself, or of people who have consented.</li>
            </ul>
          ),
        },
        {
          id: "no-guarantee",
          title: "3. Try-on images and size guidance are not guarantees",
          content: (
            <>
              <p>
                Virtual try-on images are generated visualizations. They approximate how a garment may look and can be
                inaccurate in color, fit, drape or detail. They are not a representation by Tryonist or any store that the
                garment will look or fit as shown.
              </p>
              <p>
                Size guidance is advisory. It depends on the accuracy of your measurements and on the information the
                store or brand provides. Sizing varies by brand, cut and personal preference. Tryonist is not responsible
                for purchases that do not fit, and your remedy for an unsuitable item is the selling store&apos;s return
                policy.
              </p>
            </>
          ),
        },
        {
          id: "acceptable-use",
          title: "4. Acceptable use",
          content: (
            <ul>
              <li>Do not upload unlawful content or images of people without their consent.</li>
              <li>Do not attempt to reverse-engineer, scrape, overload or interfere with the service.</li>
              <li>Do not use Tryonist to create misleading, harmful or sexualized imagery of any person.</li>
              <li>Do not use generated images in a way that infringes a store&apos;s or brand&apos;s rights.</li>
            </ul>
          ),
        },
        {
          id: "content",
          title: "5. Your content and generated images",
          content: (
            <p>
              You retain ownership of the photos and information you upload. You grant Tryonist a limited license to
              process them to provide the service, as described in the <a href={routes.privacy}>Privacy Policy</a>.
              Generated try-on images are provided for your personal, non-commercial use in deciding what to buy, unless
              a separate agreement says otherwise.
            </p>
          ),
        },
        {
          id: "stores",
          title: "6. Stores and third parties",
          content: (
            <p>
              Stores that integrate Tryonist are independent businesses. Tryonist does not sell clothing, process payments or
              handle shipping and returns. Your purchase contract is with the store, and the store&apos;s terms and
              policies apply to it.
            </p>
          ),
        },
        {
          id: "business-terms",
          title: "7. Business and developer use",
          content: (
            <p>
              Use of the Tryonist API, plugins or merchant features will be governed by separate business terms, which
              will be provided before access is granted. Preview documentation on this website is informational and
              does not create any obligation to provide the described features.
            </p>
          ),
        },
        {
          id: "availability",
          title: "8. Availability and changes",
          content: (
            <p>
              Tryonist is an evolving product. We may change, suspend or discontinue features, and we do not guarantee
              uninterrupted availability. We will give reasonable notice of material changes where practical.
            </p>
          ),
        },
        {
          id: "liability",
          title: "9. Disclaimers and limitation of liability",
          content: (
            <p>
              The service is provided &ldquo;as is&rdquo; without warranties of any kind, to the extent permitted by
              law. To the same extent, Tryonist is not liable for indirect, incidental or consequential losses, and our
              total liability for any claim is limited to the amount you paid us in the twelve months before the claim
              (or, if nothing, a nominal amount). Nothing in these terms limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          id: "termination",
          title: "10. Termination",
          content: (
            <p>
              You can delete your account at any time. We may suspend or terminate accounts that breach these terms.
              Sections that by their nature should survive termination will do so.
            </p>
          ),
        },
        {
          id: "general",
          title: "11. General",
          content: (
            <p>
              These terms are the entire agreement between you and Tryonist regarding the service. If any part is found
              unenforceable, the rest remains in effect. Questions about these terms:{" "}
              <a href={`mailto:${siteConfig.contact.general}`}>{siteConfig.contact.general}</a>, or write to{" "}
              {siteConfig.legal.entityName}, {formatAddress()}.
            </p>
          ),
        },
      ]}
    />
  );
}
