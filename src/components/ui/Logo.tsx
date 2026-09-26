import Link from "next/link";
import { cn } from "@/lib/utils";

/** Brand mark: a rounded square with an abstract "fit" outline. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={cn("size-7", className)}
    >
      <rect width="32" height="32" rx="8" fill="#243DFF" />
      <path
        d="M10 9.5h12M10 9.5v13M10 16h8"
        stroke="#fff"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="22.5" r="2" fill="#fff" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="FitID home"
      className={cn("inline-flex items-center gap-2 rounded-md", className)}
    >
      <LogoMark />
      <span className={cn("text-lg font-semibold tracking-tight", inverted ? "text-white" : "text-ink")}>
        FitID
      </span>
    </Link>
  );
}
