"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

interface Me {
  user: { name: string; email: string } | null;
  signInAvailable: boolean;
}

/**
 * Header account entry. Pages stay static: the signed-in state is fetched in
 * the browser, so nothing is shown until we know (no "Sign in" flash).
 */
export function AccountButton({ variant = "header" }: { variant?: "header" | "drawer" }) {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? (response.json() as Promise<Me>) : null))
      .then((data) => {
        if (!cancelled && data) setMe(data);
      })
      .catch(() => undefined);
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
        aria-label="Sign in"
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium text-ink/80 hover:bg-surface hover:text-ink",
          drawer ? "h-12 w-full border border-line text-base" : "size-9 text-sm xl:h-9 xl:w-auto xl:px-3",
        )}
      >
        {/* At 1024 px the header has no room for words: an icon until xl. */}
        {drawer ? null : <UserRound className="size-5 xl:hidden" aria-hidden="true" />}
        <span className={drawer ? undefined : "hidden xl:inline"}>Sign in</span>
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
      {drawer ? "My account" : <span className="hidden xl:inline">Account</span>}
    </Link>
  );
}
