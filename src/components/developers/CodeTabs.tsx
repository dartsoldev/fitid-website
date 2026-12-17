"use client";

import { useId, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CodeSample {
  label: string;
  code: string;
}

/** A dark code box with a copy button, and tabs when there is more than one language. */
export function CodeTabs({ title, samples }: { title: string; samples: CodeSample[] }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const sample = samples[index] ?? samples[0]!;
  const tabbed = samples.length > 1;

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-line bg-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2">
        <span className="font-mono text-xs text-white/60">{title}</span>
        <div className="flex items-center gap-1">
          {tabbed ? (
            <div role="tablist" aria-label={`${title}: language`} className="flex gap-1">
              {samples.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-selected={i === index}
                  aria-controls={`${id}-panel`}
                  onClick={() => {
                    setIndex(i);
                    setCopied(false);
                  }}
                  className={cn("rounded-md px-2.5 py-1.5 text-xs font-medium", i === index ? "bg-white/15 text-white" : "text-white/60 hover:text-white")}
                >
                  {s.label}
                </button>
              ))}
            </div>
          ) : null}
          <button
            type="button"
            aria-label={copied ? "Copied" : `Copy ${title}`}
            className="rounded-md p-2 text-white/60 hover:text-white"
            onClick={async () => {
              await navigator.clipboard?.writeText(sample.code);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
      <pre
        id={`${id}-panel`}
        {...(tabbed ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${index}` } : {})}
        className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-white/90 sm:p-5"
        tabIndex={0}
      >
        <code>{sample.code}</code>
      </pre>
    </div>
  );
}
