"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { NavGroup } from "@/types/nav";
import { cn } from "@/lib/utils";
import { NavIcon } from "./NavIcon";

/**
 * Accessible desktop dropdown for one group of header links: a two-column panel
 * with an icon and one short line per link. The panel is placed against the
 * nearest positioned parent (the menu list in Header), so every panel opens
 * centred under the menu bar and never runs off the screen.
 */
export function NavMenu({ group }: { group: NavGroup }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Close on route change (state adjustment during render).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = group.items.some((item) => pathname.startsWith(item.href));

  return (
    <div
      ref={rootRef}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[15px] font-medium hover:bg-surface hover:text-ink",
          isActive ? "text-ink" : "text-ink/80",
        )}
      >
        {group.label}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 text-muted transition-transform", open && "rotate-180")}
        />
      </button>

      <div
        id={menuId}
        role="menu"
        aria-label={group.label}
        className={cn(
          "nav-panel absolute left-1/2 top-full z-50 mt-2 w-[42rem] -translate-x-1/2 overflow-hidden rounded-2xl border border-line bg-white shadow-float",
          open ? "block" : "hidden",
        )}
      >
        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 p-2.5">
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              className="group/item flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-surface"
            >
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition-colors group-hover/item:bg-primary-500 group-hover/item:text-white">
                <NavIcon name={item.icon} className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-medium leading-snug text-ink">{item.label}</span>
                {item.description ? (
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted">{item.description}</span>
                ) : null}
              </span>
            </Link>
          ))}
        </div>
        {group.note || group.footer ? (
          <div className="flex items-center justify-between gap-4 border-t border-line bg-surface px-5 py-3 text-sm">
            <span className="text-muted">{group.note}</span>
            {group.footer ? (
              <Link
                href={group.footer.href}
                role="menuitem"
                className="inline-flex items-center gap-1 font-semibold text-primary-600 hover:underline"
              >
                {group.footer.label}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
