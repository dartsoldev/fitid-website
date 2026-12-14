"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { NavGroup, NavItem } from "@/types/nav";
import { AccountButton } from "@/components/auth/AccountButton";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  productGroup: NavGroup;
  primary: NavItem[];
}

/**
 * Full-screen mobile drawer. Traps focus while open, locks page scroll,
 * closes on Escape and on navigation.
 *
 * The panel is portaled to <body>: the sticky header uses backdrop-filter,
 * which would otherwise become the containing block for a fixed child.
 */
export function MobileNav({ productGroup, primary }: MobileNavProps) {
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
          <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            {productGroup.label}
          </p>
          <ul className="mb-3">
            {productGroup.items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={itemClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="my-2 border-t border-line" />
          <ul className="mt-3">
            {primary.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={itemClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid gap-2 border-t border-line p-4 sm:p-6">
          <Button href="/try-on" size="lg" fullWidth>
            Try it live
          </Button>
          <Button href={siteConfig.links.getApp} variant="secondary" size="lg" fullWidth>
            Get Tryonclick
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
