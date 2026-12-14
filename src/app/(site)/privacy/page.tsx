import type { Metadata } from "next";
import { formatAddress, siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = createMetadata({
  title: "Privacy Policy",
  description:
    "How Tryonist collects, uses, shares and protects personal data including body measurements and photos, and the choices and rights you have.",
  path: routes.privacy,
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      path={routes.privacy}
      updatedAt={siteConfig.legal.privacyUpdated}
      intro="This policy explains what personal data Tryonist collects through this website and the Tryonist app, how we use it, who we share it with, and the choices you have. Because Tryonist works with body measurements and photos, we have tried to be specific rather than generic."
      sections={[
        {
          id: "scope",
          title: "1. Who we are and what this covers",
          content: (
            <>
              <p>
                {siteConfig.legal.entityName} (&ldquo;Tryonist&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates the
                website at {siteConfig.url} and the Tryonist mobile application. This policy applies to both. Where a store
                or third-party platform integrates Tryonist, that store&apos;s own privacy policy governs the data it
                collects on its site; this policy governs what Tryonist does.
              </p>
            </>
          ),
        },
        {
          id: "data-we-collect",
          title: "2. Data we collect",
          content: (
            <>
              <p>
                <strong>On the website</strong>, we collect the information you submit through forms (name, email
                address, message content, store URL or company) and standard technical data such as IP address, browser
                type and pages visited, which our hosting provider logs for security and reliability.
              </p>
              <p>
                <strong>In the app</strong>, when you create a Tryonist profile we collect:
              </p>
              <ul>
                <li>
                  <strong>Account details:</strong> your name, email address and sign-in details. If you sign in with
                  Google, we receive your name and email address from Google, never your Google password.
                </li>
                <li>
                  <strong>Fit information:</strong> gender, height and weight, and, if you choose to add them, your date
                  of birth and body measurements. We use these only to suggest a clothing size.
                </li>
                <li>
                  <strong>Photos:</strong> the photos of yourself and of clothes that you add, and the try-on pictures
                  made from them.
                </li>
                <li>
                  <strong>What you do in the app:</strong> wardrobe items you add, items you save, your try-on history
                  and the size guidance shown to you.
                </li>
                <li>
                  <strong>Notifications:</strong> if you allow notifications, a token that lets us send price alerts to
                  your phone. You can switch alerts off in the app at any time.
                </li>
              </ul>
              <p>
                Answers to the quick size questions are kept on your phone. They are sent to us only to work out a size
                and are not stored on our servers. The app does not collect your location, contacts or payment details:
                you buy on the store&apos;s own website.
              </p>
              <p>
                Photos and body measurements are sensitive. We only collect them when you actively add them, and you can
                use parts of Tryonist without them (for example, size guidance without a photo).
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "3. How we use it",
          content: (
            <ul>
              <li>To create and maintain your Tryonist profile and generate virtual try-ons and size guidance for you.</li>
              <li>To let a store you have authorized request try-ons and size guidance for its products.</li>
              <li>To tell you when an item you saved gets cheaper, if you have price alerts switched on.</li>
              <li>To respond to messages and waitlist signups you send us.</li>
              <li>To secure, monitor and improve the service, including debugging and abuse prevention.</li>
              <li>To send service messages, and marketing emails only where you have opted in.</li>
            </ul>
          ),
        },
        {
          id: "ai-processing",
          title: "4. AI processing and your photos",
          content: (
            <>
              <p>
                Virtual try-on uses machine-learning models to generate an image from your photo and a garment image.
                Generation may be performed by specialized model providers acting as our processors. They are
                contractually limited to processing your images to fulfil your request and are not permitted to retain
                them beyond that purpose or use them to train models.
              </p>
              <p>
                We do not use your photos to train models without your explicit, separate consent. Generated try-on
                images are stored in your profile so you can review them and are deleted when you delete them or your
                account.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "5. Who we share data with",
          content: (
            <>
              <p>
                <strong>Stores you authorize.</strong> When you connect your Tryonist profile to a store, that store receives the
                try-on results and size guidance for its products. It does not receive your original photos. It may
                receive the measurement categories used to produce guidance where necessary to display it.
              </p>
              <p>
                <strong>Service providers.</strong> Cloud hosting, storage, email delivery, analytics and AI model
                providers that process data on our behalf under contract.
              </p>
              <p>
                <strong>Legal.</strong> Where required by law, to protect our rights, or in connection with a corporate
                transaction, subject to this policy.
              </p>
              <p>We do not sell personal data.</p>
            </>
          ),
        },
        {
          id: "retention",
          title: "6. Retention",
          content: (
            <p>
              We keep your Tryonist data for as long as your account is active. When you delete a photo, a try-on, or your
              account, we remove it from active systems promptly and from backups within our standard backup cycle.
              Website form submissions are retained as long as needed to respond and for a reasonable period afterwards.
            </p>
          ),
        },
        {
          id: "your-rights",
          title: "7. Your choices and rights",
          content: (
            <>
              <ul>
                <li>Access, correct or delete your profile data from within the app.</li>
                <li>
                  In the app, under Profile, then Privacy and my data, you can download a copy of your data, delete your
                  body photos, delete your try-on history, or delete your whole account.
                </li>
                <li>
                  If you no longer have the app, see <a href={routes.deleteAccount}>how to delete your account</a>.
                </li>
                <li>Revoke a store&apos;s access to your Tryonist profile at any time.</li>
                <li>Unsubscribe from marketing emails using the link in any message.</li>
                <li>
                  Depending on where you live, you may have additional rights (such as data portability or objection).
                  To exercise them, email <a href={`mailto:${siteConfig.contact.privacy}`}>{siteConfig.contact.privacy}</a>.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "security",
          title: "8. Security",
          content: (
            <p>
              We use encryption in transit and at rest, access controls and monitoring to protect your data. No system is
              perfectly secure; see our <a href={routes.security}>Security page</a> for how we approach it and how to
              report a vulnerability.
            </p>
          ),
        },
        {
          id: "children",
          title: "9. Children",
          content: (
            <p>
              Tryonist is not directed at children under 16 and we do not knowingly collect their personal data. If you
              believe a child has provided data to us, contact us and we will delete it.
            </p>
          ),
        },
        {
          id: "international",
          title: "10. International transfers",
          content: (
            <p>
              Our providers may process data in countries other than your own. Where required, we use appropriate
              safeguards such as standard contractual clauses.
            </p>
          ),
        },
        {
          id: "changes",
          title: "11. Changes and contact",
          content: (
            <p>
              We will update this policy as the product evolves and show the date of the latest version at the top.
              Questions: <a href={`mailto:${siteConfig.contact.privacy}`}>{siteConfig.contact.privacy}</a>, or write to{" "}
              {siteConfig.legal.entityName}, {formatAddress()}.
            </p>
          ),
        },
      ]}
    />
  );
}
