import type { Metadata } from "next";
import { formatAddress, siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { createMetadata } from "@/lib/seo";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = createMetadata({
  title: "Refund Policy",
  description: "How refunds work for Tryonclick credits and store plans: what can be refunded, how to ask, and how long it takes.",
  path: routes.refundPolicy,
});

/** Date this policy last changed. */
const REFUND_POLICY_UPDATED = "2026-12-14";

export default function RefundPolicyPage() {
  const support = siteConfig.contact.general;
  return (
    <LegalPage
      title="Refund Policy"
      path={routes.refundPolicy}
      updatedAt={REFUND_POLICY_UPDATED}
      intro="This policy explains when you can get your money back for things you buy from Tryonclick: packs of try-on credits for shoppers, and monthly plans for stores. It does not limit any rights you have under the law where you live."
      sections={[
        {
          id: "free",
          title: "1. What is free",
          content: (
            <p>
              Everyone gets {TRYON_FREE_PER_DAY} free try-ons a day, and new accounts get {SIGNUP_BONUS_CREDITS} free credits. Stores can use the
              Tryonclick button free during early access. Nothing free is charged, so there is nothing to refund.
            </p>
          ),
        },
        {
          id: "credits",
          title: "2. Try-on credits",
          content: (
            <ul>
              <li>
                <strong>Failed pictures:</strong> if a try-on paid with a credit cannot be made, the credit is returned to your account automatically.
                You do not need to ask.
              </li>
              <li>
                <strong>Unused packs:</strong> you can ask for a full refund of a credit pack within 14 days of buying it, as long as you have not used
                any credits from that pack. The credits are then removed from your account.
              </li>
              <li>
                <strong>Used credits</strong> cannot be refunded, because each one paid for a picture our AI server made for you.
              </li>
              <li>Credits do not expire while your account is open. If you delete your account, any credits left are lost, so ask for a refund first.</li>
            </ul>
          ),
        },
        {
          id: "plans",
          title: "3. Store plans",
          content: (
            <ul>
              <li>Store plans are paid monthly. You can cancel at any time from your store dashboard (Manage plan).</li>
              <li>After you cancel, your plan stays on until the end of the month you paid for, and you are not charged again.</li>
              <li>We do not refund part of a month that has already started, except where the law requires it.</li>
            </ul>
          ),
        },
        {
          id: "mistakes",
          title: "4. Mistakes and double charges",
          content: (
            <p>
              If you were charged twice, charged after cancelling, or charged in error, tell us and we will refund the wrong charge in full, whatever
              the date.
            </p>
          ),
        },
        {
          id: "how",
          title: "5. How to ask for a refund",
          content: (
            <p>
              Email <a href={`mailto:${support}`}>{support}</a> from the email address on your account. Tell us the date of the payment and what it
              was for. We reply within 3 business days. Approved refunds go back to the card or method you paid with, through our payment provider,
              Stripe. Banks usually take 5 to 10 business days to show it.
            </p>
          ),
        },
        {
          id: "contact",
          title: "6. Who we are",
          content: (
            <p>
              Tryonclick is operated by {siteConfig.legal.entityName}, {formatAddress()}. Payments are processed by Stripe; we never see or store your
              full card number. See also our <a href={routes.terms}>Terms of Service</a>.
            </p>
          ),
        },
      ]}
    />
  );
}
