import Link from "next/link";
import { BOOK_DEMO_URL } from "@/constants/booking";
import { headerMenus, pricingLink } from "@/constants/nav";
import { routes } from "@/constants/routes";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { AccountButton } from "@/components/auth/AccountButton";
import { MobileNav } from "./MobileNav";
import { NavMenu } from "./NavMenu";

/**
 * Sticky global header: logo, centred menus, actions on the right. After a little
 * scrolling it turns into a floating rounded bar (CSS only, see ".site-bar" in
 * globals.css; browsers without scroll animations keep the plain bar).
 * Only the dropdowns, the drawer and the account button ship client JS.
 */
export function Header() {
  const [product, tools, stores, resources] = headerMenus;
  return (
    <header className="sticky top-0 z-40">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary-500 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <div className="site-bar mx-auto border-b border-line/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8">
          <Logo />
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="relative flex items-center gap-0.5">
              <li>
                <NavMenu group={product!} />
              </li>
              <li>
                <NavMenu group={tools!} />
              </li>
              <li>
                <NavMenu group={stores!} />
              </li>
              <li>
                <Link href={pricingLink.href} className="inline-flex h-10 items-center rounded-full px-3.5 text-[15px] font-medium text-ink/80 hover:bg-surface hover:text-ink">
                  {pricingLink.label}
                </Link>
              </li>
              <li>
                <NavMenu group={resources!} />
              </li>
            </ul>
          </nav>

          <div className="hidden items-center justify-end gap-2 lg:flex">
            <AccountButton />
            {/* Four menus need the room on small laptops; the demo link is also in the drawer and on /business. */}
            <span className="hidden xl:block">
              <Button href={BOOK_DEMO_URL} variant="secondary" size="sm" className="shadow-card">
                Book a demo
              </Button>
            </span>
            <Button href={routes.tryOn} size="sm">
              Start free
            </Button>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <AccountButton />
            <MobileNav groups={headerMenus} link={pricingLink} />
          </div>
        </div>
      </div>
    </header>
  );
}
