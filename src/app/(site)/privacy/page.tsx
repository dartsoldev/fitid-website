import type { Metadata } from "next";
import { formatAddress, siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = createMetadata({
  title: "Privacy Policy",
  description:
    "How Tryonclick collects, uses, shares and protects personal data including body measurements and photos, and the choices and rights you have.",
  path: routes.privacy,
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      path={routes.privacy}
      updatedAt={siteConfig.legal.privacyUpdated}
      intro="This policy explains what personal data Tryonclick collects through this website and the Tryonclick app, how we use it, who we share it with, and the choices you have. Because Tryonclick works with body measurements and photos, we have tried to be specific rather than generic."
      sections={[
        {
          id: "scope",
          title: "1. Who we are and what this covers",
          content: (
            <>
              <p>
                {siteConfig.legal.entityName} (&ldquo;Tryonclick&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates the
                website at {siteConfig.url} and the Tryonclick mobile application. This policy applies to both. Where a store
                or third-party platform integrates Tryonclick, that store&apos;s own privacy policy governs the data it
                collects on its site; this policy governs what Tryonclick does.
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
                <strong>When you sign in on the website with Google</strong>, we receive your name and email address
                from Google and store them with your account, along with the dates you created it and last signed in.
                We never receive your Google password. You can delete your account at any time from the My account page.
              </p>
              <p>
                <strong>When you sign in with your email</strong>, we store your email address with your account and send
                you a 6-digit code to type in. We keep only a scrambled copy of the code, and it is deleted after 10
                minutes or once it is used. There is no password.
              </p>
              <p>
                <strong>Credits and payments.</strong> For signed-in accounts we keep your credit balance and a list of
                credit changes (welcome bonus, try-ons paid with a credit, purchases). When you buy credits or a store
                plan, payment is handled by Stripe: we receive a payment confirmation and Stripe&apos;s customer and
                subscription references, never your full card number. When you delete your account we keep only a
                one-way code of your Google account or email address, so the welcome bonus is not given twice.
              </p>
              <p>
                <strong>Your free try-ons.</strong> When you use a free try-on without an account, we set one cookie that remembers it on your device
                for a year. It holds only references to those pictures and is not used to follow you. Pictures made this way carry a small
                tryonclick.com mark; pictures made while signed in do not.
              </p>
              <p>
                <strong>Your photo on your device.</strong> So you do not have to add it again, the try-on keeps your own photo in this
                browser for 7 days. It stays on your device and is not sent to us for this. Untick &ldquo;Remember my photo on this
                device&rdquo; to remove it at once.
              </p>
              <p>
                <strong>Pictures started early.</strong> On tryonclick.com, after you add a photo or pick a garment, we may send your photo and the
                garment to our AI server before you press the button, so you wait less. At most one such picture waits for you at a time. It is
                not shown to anyone, it is removed within 7 days like every other picture, and it uses no free try or credit unless you ask
                for it. A photo remembered on your device is not sent just because you open the page. Inside other stores, your photo is
                sent only when you press the button.
              </p>
              <p>
                <strong>Sharing a picture.</strong> Nothing is shared unless you press Share. &ldquo;Send picture&rdquo; hands the picture to
                the app you choose on your device. A share link (WhatsApp, Facebook, email and others) opens a page with your picture that
                anyone with the link can see. That page is hidden from search engines and stops working when the picture is removed,
                within 7 days.
              </p>
              <p>
                <strong>Store accounts.</strong> If you add a store, we keep its name, website addresses, key and plan,
                and count try-ons made through its key per day. These counts contain no shopper photos or personal
                details.
              </p>
              <p>
                <strong>Sales after a try-on (inside stores).</strong> When a store uses our button with its key, the button keeps a random
                shopper id in your browser&apos;s storage on that store&apos;s website. It is not your name, email or card, and we do not link
                it to a Tryonclick account. We use it to tell the store, as totals, how many shoppers tried products on and how many then
                bought. We receive: one visit note per day, which products you tried on, and, if the store adds our line to its order
                confirmation page, the order number, total, currency and product links. We never receive your name, email, address or payment
                details from the store. An id not seen for 90 days is deleted; order records are deleted after 13 months. You can clear the id
                at any time by clearing that website&apos;s data in your browser.
              </p>
              <p>
                <strong>&ldquo;Email me this look&rdquo; (inside stores).</strong> After a try-on inside a store, you may choose to type your
                email to get the picture. This is optional. We email you the picture and share your address with that store, with the
                product you tried. A separate box, unticked unless you tick it, asks whether the store may send you news and offers; if you
                tick it, we save its exact wording and the time as a record of your choice. Every email has an unsubscribe link. The store
                can download and delete these addresses, and it is responsible for how it uses them under its own privacy policy. Addresses
                are deleted when the store is deleted, or earlier if you ask us.
              </p>
              <p>
                <strong>API keys.</strong> If you make an API key, we keep its name, a one-way code of the key, when it was made and last used, and how
                many pictures it made per day. For each picture we keep its status for 6 days, without the photos. Deleting your account deletes your
                keys.
              </p>
              <p>
                <strong>Face tools.</strong> The face shape detector and the glasses try-on work on your photo inside your browser. The photo
                is not sent to us and is not saved. The first time you use one, your browser downloads the face-tracking
                files from Google and jsDelivr, which, like any website you load a file from, see your IP address.
              </p>
              <p>
                <strong>Cookies and visit measurement.</strong> We use cookies that the site needs to work (for
                example to keep you signed in, and to remember your cookie choice). Only if you press
                &ldquo;Accept&rdquo; on our cookie banner, we also use Google Analytics, Google Tag Manager and the Meta Pixel to count
                visits and see which pages and ads bring people to the site. These set their own cookies and receive
                technical data such as pages viewed, your browser, an approximate location and which ad you came from.
                They never receive your try-on photos or measurements. If you decline, they are not loaded at all. You
                can change your choice at any time with &ldquo;Cookie settings&rdquo; at the bottom of every page.
              </p>
              <p>
                <strong>In the app</strong>, when you create a Tryonclick profile we collect:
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
                use parts of Tryonclick without them (for example, size guidance without a photo).
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "3. How we use it",
          content: (
            <ul>
              <li>To create and maintain your Tryonclick profile and generate virtual try-ons and size guidance for you.</li>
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
                <strong>Stores you authorize.</strong> When you connect your Tryonclick profile to a store, that store receives the
                try-on results and size guidance for its products. It does not receive your original photos. It may
                receive the measurement categories used to produce guidance where necessary to display it.
              </p>
              <p>
                <strong>Service providers.</strong> Cloud hosting, storage, email delivery, analytics and AI model
                providers that process data on our behalf under contract, and Stripe for payments. If you book a demo, you give
                your name, email and chosen time to Calendly, which passes them to us.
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
              We keep your Tryonclick data for as long as your account is active. When you delete a photo, a try-on, or your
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
                <li>Revoke a store&apos;s access to your Tryonclick profile at any time.</li>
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
              Tryonclick is not directed at children under 16 and we do not knowingly collect their personal data. If you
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
