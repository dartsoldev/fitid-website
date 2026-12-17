"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMe, type Me } from "@/lib/users/me-client";
import { cn } from "@/lib/utils";

/**
 * Header account entry. Pages stay static: the signed-in state is fetched in
 * the browser, so nothing is shown until we know (no "Sign in" flash).
 */
export function AccountButton({ variant = "header" }: { variant?: "header" | "drawer" }) {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchMe().then((data) => {
      if (!cancelled && data) setMe(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!me || (!me.user && !me.signInAvailable)) return null;

  const drawer = variant === "drawer";
  if (!me.user) {
    return (
      <Link
        href="/sign-in"
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-line bg-white font-medium text-ink hover:bg-surface",
          drawer ? "h-12 w-full text-base" : "h-10 px-3 text-sm lg:h-9",
        )}
      >
        Sign in
      </Link>
    );
  }

  const initial = me.user.name.trim().charAt(0).toUpperCase() || "?";
  return (
    <Link
      href="/account"
      aria-label={`Your account: ${me.user.name}`}
      className={cn(
        "inline-flex items-center gap-2 whitespace-nowrap rounded-lg font-medium text-ink hover:bg-surface",
        drawer ? "h-12 w-full justify-center border border-line text-base" : "h-9 px-2 text-sm",
      )}
    >
      <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full bg-primary-500 text-xs font-semibold text-white">
        {initial}
      </span>
      {drawer ? "My account" : <span className="hidden 2xl:inline">Account</span>}
    </Link>
  );
}
