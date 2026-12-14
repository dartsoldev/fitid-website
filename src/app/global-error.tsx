"use client";

/** Last-resort boundary when the root layout itself fails. Must render <html>. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#fff", color: "#111827", margin: 0 }}>
        <main style={{ maxWidth: 480, margin: "15vh auto", padding: "0 1rem", textAlign: "center" }}>
          <p style={{ color: "#243DFF", fontWeight: 600, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase" }}>Tryonclick</p>
          <h1 style={{ fontSize: 28, margin: "12px 0 8px" }}>Something went wrong</h1>
          <p style={{ color: "#6B7280", lineHeight: 1.6 }}>
            The page could not be displayed. Please try again.
            {error.digest ? <span style={{ display: "block", fontSize: 12, marginTop: 8 }}>Reference: {error.digest}</span> : null}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, background: "#243DFF", color: "#fff", border: 0, borderRadius: 8, padding: "12px 20px", fontSize: 15, fontWeight: 500, cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
