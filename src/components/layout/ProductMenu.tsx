"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { NavGroup } from "@/types/nav";
import { cn } from "@/lib/utils";

/** Accessible desktop dropdown for the "Product" group. */
export function ProductMenu({ group }: { group: NavGroup }) {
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
      className="relative"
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
          "inline-flex h-10 items-center gap-1 rounded-md px-2 text-sm font-medium xl:px-3 xl:text-[15px] hover:bg-surface hover:text-ink",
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
          "absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-line bg-white p-2 shadow-float",
          open ? "block" : "hidden",
        )}
      >
        {group.items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            role="menuitem"
            className="block rounded-lg px-3 py-2.5 hover:bg-surface"
          >
            <span className="block text-[15px] font-medium text-ink">{item.label}</span>
            {item.description ? (
              <span className="mt-0.5 block text-sm text-muted">{item.description}</span>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
