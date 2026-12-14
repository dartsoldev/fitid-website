import Link from "next/link";
import { cn } from "@/lib/utils";

/** Brand mark: a garment inside a camera frame ("see it on you"). The frame follows the text colour. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="6 6 68 68" aria-hidden="true" focusable="false" className={cn("size-9 text-ink", className)}>
      <path
        d="M10 24v-8a6 6 0 0 1 6-6h8M56 10h8a6 6 0 0 1 6 6v8M70 56v8a6 6 0 0 1-6 6h-8M24 70h-8a6 6 0 0 1-6-6v-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M31 22l-13 8 5 10 6-3v22h22V37l6 3 5-10-13-8c-2 6-16 6-18 0z" fill="#243DFF" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" aria-label="Tryonclick home" className={cn("inline-flex items-center gap-2.5 rounded-md", className)}>
      <LogoMark className={inverted ? "text-white" : undefined} />
      <span className="flex flex-col leading-none">
        <span className={cn("text-[1.375rem] font-extrabold tracking-tight", inverted ? "text-white" : "text-ink")}>
          Try<span className="text-primary">on</span>click
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "mt-1 pl-px text-[0.4375rem] font-semibold tracking-[0.2em] whitespace-nowrap uppercase",
            inverted ? "text-white/70" : "text-muted",
          )}
        >
          See it on you
        </span>
      </span>
    </Link>
  );
}
