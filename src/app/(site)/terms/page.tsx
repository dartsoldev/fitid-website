import type { Metadata } from "next";
import { formatAddress, siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = createMetadata({
  title: "Terms of Service",
  description:
    "The terms that govern use of the Tryonclick website and app, including what virtual try-on and size guidance do and do not promise.",
  path: routes.terms,
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      path={routes.terms}
      updatedAt={siteConfig.legal.termsUpdated}
      intro="These terms govern your use of the Tryonclick website and the Tryonclick app. By using them you agree to these terms. If you are using Tryonclick on behalf of a business, you confirm you have authority to bind that business."
      sections={[
        {
          id: "service",
          title: "1. The service",
          content: (
            <p>
              Tryonclick provides a fit profile, AI-generated virtual try-on images and size guidance for clothing. Some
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
              <li>You must be at least 16 years old to create a Tryonclick profile.</li>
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
                inaccurate in color, fit, drape or detail. They are not a representation by Tryonclick or any store that the
                garment will look or fit as shown.
              </p>
              <p>
                Size guidance is advisory. It depends on the accuracy of your measurements and on the information the
                store or brand provides. Sizing varies by brand, cut and personal preference. Tryonclick is not responsible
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
              <li>Do not use Tryonclick to create misleading, harmful or sexualized imagery of any person.</li>
              <li>Do not use generated images in a way that infringes a store&apos;s or brand&apos;s rights.</li>
            </ul>
          ),
        },
        {
          id: "content",
          title: "5. Your content and generated images",
          content: (
            <p>
              You retain ownership of the photos and information you upload. You grant Tryonclick a limited license to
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
              Stores that integrate Tryonclick are independent businesses. Tryonclick does not sell clothing, process payments or
              handle shipping and returns. Your purchase contract is with the store, and the store&apos;s terms and
              policies apply to it.
            </p>
          ),
        },
        {
          id: "credits",
          title: "7. Credits and payments",
          content: (
            <ul>
              <li>
                Everyone gets one free try-on without an account. Signed-in shoppers can use try-on credits: a welcome bonus, and packs they buy.
                One credit pays for one try-on picture, and is used only after the free try-on.
              </li>
              <li>If a picture paid with a credit cannot be made, the credit is returned automatically.</li>
              <li>Credits have no cash value, cannot be transferred, and do not expire while your account is open.</li>
              <li>
                Payments are processed by Stripe. Prices are shown before you pay. Refunds are explained in our{" "}
                <a href={routes.refundPolicy}>Refund Policy</a>.
              </li>
            </ul>
          ),
        },
        {
          id: "stores",
          title: "8. Store accounts, keys and plans",
          content: (
            <ul>
              <li>
                A store owner can add a store and receive a store key. The key identifies the store and is visible in the store&apos;s pages; it is not a
                password. You may only use a key on websites you run, and you are responsible for the pages you add the Tryonclick button to.
              </li>
              <li>
                During early access the button is free. Paid store plans, when offered, are monthly subscriptions that renew until cancelled. You can
                cancel at any time; the plan then ends at the end of the paid month.
              </li>
              <li>
                Shoppers&apos; photos go to Tryonclick, not to the store. Stores must not ask shoppers to upload photos of anyone who has not agreed.
              </li>
              <li>
                The Tryonclick API is offered as a beta. Keep your API keys secret: you are responsible for what is done with them, and live pictures use
                your credits. You may only send photos of people who have agreed to it, and you must tell them how their photo is used.
              </li>
            </ul>
          ),
        },
        {
          id: "availability",
          title: "9. Availability and changes",
          content: (
            <p>
              Tryonclick is an evolving product. We may change, suspend or discontinue features, and we do not guarantee
              uninterrupted availability. We will give reasonable notice of material changes where practical.
            </p>
          ),
        },
        {
          id: "liability",
          title: "10. Disclaimers and limitation of liability",
          content: (
            <p>
              The service is provided &ldquo;as is&rdquo; without warranties of any kind, to the extent permitted by
              law. To the same extent, Tryonclick is not liable for indirect, incidental or consequential losses, and our
              total liability for any claim is limited to the amount you paid us in the twelve months before the claim
              (or, if nothing, a nominal amount). Nothing in these terms limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          id: "termination",
          title: "11. Termination",
          content: (
            <p>
              You can delete your account at any time; any credits left on it are lost. We may suspend or terminate accounts that breach these terms.
              Sections that by their nature should survive termination will do so.
            </p>
          ),
        },
        {
          id: "general",
          title: "12. General",
          content: (
            <p>
              These terms are the entire agreement between you and Tryonclick regarding the service. If any part is found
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
