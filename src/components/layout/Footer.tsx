import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { siteConfig } from "@/config/site";
import { routes } from "@/constants/routes";
import { footerColumns } from "@/constants/nav";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { CookieSettingsButton } from "@/components/tracking/CookieSettingsButton";
import type { NavItem } from "@/types/nav";

function FooterLinks({ links, className }: { links: NavItem[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className ?? ""}`}>
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="inline-block py-0.5 text-sm text-muted hover:text-ink">
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Footer({ showCookieSettings = false }: { showCookieSettings?: boolean }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-white">
      <Container className="py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 text-lg font-medium tracking-tight text-ink">{siteConfig.tagline}</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
              AI virtual try-on and size help for online clothing stores and their shoppers.
            </p>
            <address className="mt-6 max-w-xs text-sm not-italic leading-relaxed text-muted">
              {siteConfig.legal.entityName}
              <br />
              {siteConfig.legal.address.street}
              <br />
              {siteConfig.legal.address.city}, {siteConfig.legal.address.region} {siteConfig.legal.address.postalCode}, USA
            </address>
            <SocialLinks className="mt-6" />
            <p className="mt-6 max-w-xs text-xs leading-relaxed text-muted">
              Try-on pictures are previews and size advice is a guide. Fit may vary.
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-8">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {footerColumns.map((column) => (
                <li key={column.heading}>
                  <p className="text-sm font-semibold text-ink">{column.heading}</p>
                  <FooterLinks links={column.links} className="mt-3" />
                  {column.more?.length ? (
                    <details className="group mt-2.5">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded py-0.5 text-sm font-medium text-ink hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-primary-500 [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">More</span>
                        <span className="hidden group-open:inline">Less</span>
                        <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
                      </summary>
                      <FooterLinks links={column.more} className="mt-2.5" />
                    </details>
                  ) : null}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. Made with{" "}
            <span aria-hidden="true" className="text-primary-500">
              ♥
            </span>
            <span className="sr-only">love</span> by{" "}
            <a href={siteConfig.legal.entityUrl} className="font-medium text-ink underline underline-offset-2 hover:text-primary-500">
              DartSol
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={routes.privacy} className="hover:text-ink">
              Privacy
            </Link>
            <Link href={routes.terms} className="hover:text-ink">
              Terms
            </Link>
            {showCookieSettings ? <CookieSettingsButton /> : null}
          </div>
        </div>
      </Container>
    </footer>
  );
}
