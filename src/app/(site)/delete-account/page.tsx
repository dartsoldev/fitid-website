import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = createMetadata({
  title: "Delete your Tryonclick account",
  description:
    "How to delete your Tryonclick account and data: in the app, on the website, or by email if you no longer have the app. What is deleted and how long it takes.",
  path: routes.deleteAccount,
});

/** Subject line prefilled for email requests, so they are easy to find and handle. */
const mailto = `mailto:${siteConfig.contact.privacy}?subject=${encodeURIComponent("Delete my Tryonclick account")}`;

export default function DeleteAccountPage() {
  return (
    <LegalPage
      title="Delete your Tryonclick account"
      path={routes.deleteAccount}
      updatedAt={siteConfig.legal.privacyUpdated}
      intro={`You can delete your Tryonclick account and everything stored with it at any time. This page explains the three ways to do it, what is deleted, and how long it takes. Tryonclick is operated by ${siteConfig.legal.entityName}.`}
      sections={[
        {
          id: "in-the-app",
          title: "1. Delete it in the app (fastest)",
          content: (
            <>
              <ol>
                <li>Open the Tryonclick app and sign in.</li>
                <li>
                  Go to <strong>Profile</strong>, then <strong>Privacy and my data</strong>.
                </li>
                <li>
                  Tap <strong>Delete my account</strong>.
                </li>
                <li>Confirm with your password. If you signed up with Google, type DELETE to confirm.</li>
              </ol>
              <p>Your account and data are deleted straight away. This cannot be undone.</p>
            </>
          ),
        },
        {
          id: "on-the-website",
          title: "2. Delete a website account",
          content: (
            <p>
              If you signed in on this website with Google, open <a href={routes.account}>My account</a> and choose{" "}
              <strong>Delete my account</strong>. A website account and an app account are separate: deleting one does
              not delete the other.
            </p>
          ),
        },
        {
          id: "by-email",
          title: "3. Ask us by email (if you no longer have the app)",
          content: (
            <>
              <p>
                Write to <a href={mailto}>{siteConfig.contact.privacy}</a> from the email address of your Tryonclick
                account, with the subject &ldquo;Delete my Tryonclick account&rdquo;.
              </p>
              <ul>
                <li>We may reply once to confirm that the request really comes from you.</li>
                <li>We delete the account within 30 days of confirming the request, and tell you when it is done.</li>
                <li>You do not need to give a reason.</li>
              </ul>
            </>
          ),
        },
        {
          id: "what-is-deleted",
          title: "4. What is deleted",
          content: (
            <>
              <p>Deleting your account removes all of this:</p>
              <ul>
                <li>Your name, email address and sign-in details.</li>
                <li>Your profile: gender, date of birth, height, weight and body measurements.</li>
                <li>Your body photos.</li>
                <li>Your wardrobe items and their photos.</li>
                <li>Every try-on picture and your try-on history.</li>
                <li>Your saved items and price alerts.</li>
                <li>The link between your phone and your account for notifications.</li>
                <li>Your try-on credits and their history.</li>
              </ul>
              <p>
                Answers to the quick size questions are kept only on your phone. They are removed when you uninstall the
                app, or from <strong>Privacy and my data</strong> in the app.
              </p>
            </>
          ),
        },
        {
          id: "what-is-kept",
          title: "5. What is kept, and for how long",
          content: (
            <ul>
              <li>
                <strong>Backups.</strong> Copies of deleted data in our backups are overwritten within 30 days.
              </li>
              <li>
                <strong>Security logs.</strong> Our hosting provider keeps standard technical logs (such as IP address
                and time of a request) for a limited period for security. They do not contain your photos or
                measurements.
              </li>
              <li>
                <strong>Messages you sent us.</strong> Emails and contact-form messages are kept for as long as needed to
                answer you. Ask us in the same email if you want those deleted too.
              </li>
            </ul>
          ),
        },
        {
          id: "delete-part",
          title: "6. Delete only part of your data",
          content: (
            <>
              <p>You can keep your account and delete only some of it. In the app, under Privacy and my data:</p>
              <ul>
                <li>
                  <strong>Delete my body photos</strong> removes your photos and keeps your measurements.
                </li>
                <li>
                  <strong>Delete my try-on history</strong> removes every try-on picture.
                </li>
                <li>
                  <strong>Download my data</strong> gives you a copy of what we hold before you decide.
                </li>
              </ul>
              <p>
                More detail is in our <a href={routes.privacy}>Privacy Policy</a>. Questions:{" "}
                <a href={`mailto:${siteConfig.contact.privacy}`}>{siteConfig.contact.privacy}</a>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
