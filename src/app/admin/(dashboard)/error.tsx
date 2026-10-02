"use client";

import { useEffect } from "react";
import { Alert } from "@/components/admin/form";
import { Button } from "@/components/ui/Button";

/** Admin error boundary: actionable, keeps the shell. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Admin page error", error.digest ?? "");
  }, [error]);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-xl font-semibold text-ink">This page hit an error</h1>
      <Alert tone="error" className="mt-4">
        <p>The action may not have completed. Check the list before repeating it, then try again.</p>
        {error.digest ? <p className="mt-1 font-mono text-xs text-muted">Reference: {error.digest}</p> : null}
      </Alert>
      <div className="mt-5 flex gap-2">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button href="/admin" variant="secondary">
          Dashboard
        </Button>
      </div>
    </div>
  );
}
