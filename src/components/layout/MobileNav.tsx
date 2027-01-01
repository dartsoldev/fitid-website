"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { BOOK_DEMO_URL } from "@/constants/booking";
import { routes } from "@/constants/routes";
import type { NavGroup, NavItem } from "@/types/nav";
import { AccountButton } from "@/components/auth/AccountButton";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { NavIcon } from "./NavIcon";

interface MobileNavProps {
  groups: NavGroup[];
  link: NavItem;
}

/**
 * Full-screen mobile drawer. Traps focus while open, locks page scroll,
 * closes on Escape and on navigation.
 *
 * The panel is portaled to <body>: the sticky header uses backdrop-filter,
 * which would otherwise become the containing block for a fixed child.
 */
export function MobileNav({ groups, link }: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close when the route changes (state adjustment during render, no effect needed).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusable?.[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key === "Tab" && focusable && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const itemClass =
    "flex min-h-12 items-center rounded-lg px-3 text-base font-medium text-ink hover:bg-surface";

  const panel = (
      <div
        id={panelId}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={cn("fixed inset-0 z-50 flex-col bg-white", open ? "flex" : "hidden")}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6">
          <Logo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => {
              setOpen(false);
              triggerRef.current?.focus();
            }}
            className="inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-surface"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {groups.map((group, index) => (
            <details key={group.label} open={index === 0} className="group border-b border-line">
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between px-3 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {group.label}
                <ChevronDown aria-hidden="true" className="size-5 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <ul className="pb-3">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 hover:bg-surface">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                        <NavIcon name={item.icon} className="size-[18px]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-medium leading-snug text-ink">{item.label}</span>
                        {item.description ? (
                          <span className="block text-[13px] leading-snug text-muted">{item.description}</span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                ))}
                {group.footer ? (
                  <li>
                    <Link href={group.footer.href} className="flex min-h-11 items-center px-3 text-[15px] font-semibold text-primary-600">
                      {group.footer.label}
                    </Link>
                  </li>
                ) : null}
              </ul>
            </details>
          ))}
          <Link href={link.href} className={itemClass}>
            {link.label}
          </Link>
        </nav>

        <div className="grid gap-2 border-t border-line p-4 sm:p-6">
          <Button href={routes.tryOn} size="lg" fullWidth>
            Start free
          </Button>
          <Button href={BOOK_DEMO_URL} variant="secondary" size="lg" fullWidth>
            Book a demo
          </Button>
          <AccountButton variant="drawer" />
        </div>
      </div>
  );

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-surface"
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
      </button>

      {open ? createPortal(panel, document.body) : null}
    </div>
  );
}
