"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/** Public error boundary: friendly, no internals exposed. */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Reported to the server log by Next.js; nothing sensitive is rendered here.
    console.error("Page error", error.digest ?? "");
  }, [error]);

  return (
    <Container size="narrow" className="py-24 text-center sm:py-32">
      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-primary-500">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">We couldn&apos;t load this page</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">
        This is on our side, not yours. Try again, or head back to the homepage.
        {error.digest ? <span className="mt-2 block text-xs text-muted">Reference: {error.digest}</span> : null}
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button href="/" variant="secondary">
          Back to home
        </Button>
      </div>
    </Container>
  );
}
