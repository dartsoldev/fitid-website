import Link from "next/link";
import { siteConfig } from "@/config/site";
import { primaryNav, productMenu } from "@/constants/nav";
import { routes } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { AccountButton } from "@/components/auth/AccountButton";
import { MobileNav } from "./MobileNav";
import { ProductMenu } from "./ProductMenu";

/**
 * Sticky global header. Server component; only the Product dropdown and the
 * mobile drawer ship client JS.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary-500 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3 xl:gap-8">
          <Logo />
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              <li>
                <ProductMenu group={productMenu} />
              </li>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex h-10 items-center whitespace-nowrap rounded-md px-1.5 text-sm xl:px-3 xl:text-[15px] font-medium text-ink/80 hover:bg-surface hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {/* Shown from xl up: at lg the nav needs the room. */}
          <span className="hidden xl:block">
            <Button href={siteConfig.links.getApp} variant="ghost" size="sm">
              Get Tryonclick
            </Button>
          </span>
          <AccountButton />
          <Button href={routes.tryOn} size="sm">
            Try it live
          </Button>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <AccountButton />
          <MobileNav productGroup={productMenu} primary={primaryNav} />
        </div>
      </Container>
    </header>
  );
}
