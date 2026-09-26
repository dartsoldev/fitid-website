"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShareActionsProps {
  url: string;
  title: string;
  className?: string;
}

const noopSubscribe = () => () => {};
const readCanShare = () => typeof navigator !== "undefined" && "share" in navigator;
const serverCanShare = () => false;

/** Copy-link + native share (when supported) + X/LinkedIn intents. */
export function ShareActions({ url, title, className }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(noopSubscribe, readCanShare, serverCanShare);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable; the URL is still in the address bar */
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      /* user dismissed */
    }
  }

  const linkClass =
    "inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-sm font-medium text-ink hover:bg-surface";

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} aria-label="Share this article">
      <button type="button" onClick={copy} className={linkClass}>
        {copied ? (
          <Check className="size-4 text-success" aria-hidden="true" />
        ) : (
          <Link2 className="size-4" aria-hidden="true" />
        )}
        {copied ? "Copied" : "Copy link"}
      </button>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        Share on X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        LinkedIn
      </a>
      {canShare ? (
        <button type="button" onClick={nativeShare} className={linkClass}>
          <Share2 className="size-4" aria-hidden="true" />
          More
        </button>
      ) : null}
    </div>
  );
}
