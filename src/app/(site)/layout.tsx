import type { ReactNode } from "react";
import { routes } from "@/constants/routes";
import { organizationSchema, webSiteSchema } from "@/lib/schema";
import { readTrackingIds, trackingOn } from "@/lib/tracking/config";
import { ConsentAndTracking } from "@/components/tracking/ConsentAndTracking";
import { SignUpPopup } from "@/components/auth/SignUpPopup";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/seo/JsonLd";

/** Public marketing site chrome. The admin area has its own shell. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  // Tracking IDs are read when the site is built; with none set, no banner and nothing loads.
  const tracking = readTrackingIds();
  return (
    <>
      <JsonLd data={[organizationSchema(), webSiteSchema()]} />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer showCookieSettings={trackingOn(tracking)} />
      <SignUpPopup waitForConsent={trackingOn(tracking)} />
      {trackingOn(tracking) ? <ConsentAndTracking ga={tracking.ga} gtm={tracking.gtm} pixel={tracking.pixel} privacyHref={routes.privacy} /> : null}
    </>
  );
}
