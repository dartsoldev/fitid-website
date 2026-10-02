import type { ReactNode } from "react";
import { organizationSchema, webSiteSchema } from "@/lib/schema";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/seo/JsonLd";

/** Public marketing site chrome. The admin area has its own shell. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={[organizationSchema(), webSiteSchema()]} />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
