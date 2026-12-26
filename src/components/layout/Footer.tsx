import Link from "next/link";
import { formatAddress, siteConfig } from "@/config/site";
import { footerColumns } from "@/constants/nav";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { CookieSettingsButton } from "@/components/tracking/CookieSettingsButton";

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
          </div>

          <nav aria-label="Footer" className="lg:col-span-8">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {footerColumns.map((column) => (
                <li key={column.heading}>
                  <p className="text-sm font-semibold text-ink">{column.heading}</p>
                  <ul className="mt-3 space-y-2.5">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="inline-block py-0.5 text-sm text-muted hover:text-ink"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p>
              © {year} {siteConfig.name}, a product of {siteConfig.legal.entityName}. All rights reserved.
            </p>
            <p className="mt-1">
              Made with{" "}
              <span aria-hidden="true" className="text-primary-500">
                ♥
              </span>
              <span className="sr-only">love</span> by{" "}
              <a href={siteConfig.legal.entityUrl} className="font-medium text-ink underline underline-offset-2 hover:text-primary-500">
                DartSol
              </a>
            </p>
            <address className="mt-1 text-xs not-italic">{formatAddress()}</address>
          </div>
          <div className="flex flex-col gap-1 sm:items-end">
            <p className="text-xs">Virtual try-on images are visualizations and size guidance is advisory. Fit may vary.</p>
            {showCookieSettings ? <CookieSettingsButton /> : null}
          </div>
        </div>
      </Container>
    </footer>
  );
}
