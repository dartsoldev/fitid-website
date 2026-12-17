"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, Trash2 } from "lucide-react";
import { siteApi } from "@/components/dashboard/api";
import { Badge } from "@/components/ui/Badge";
import type { PublicApiKey } from "@/lib/developer";

const field = "mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-primary-500";
const secondary = "inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-surface disabled:opacity-60";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Make, see and delete API keys. A new key is shown once, here, and never again. */
export function ApiKeys({ initial, max }: { initial: PublicApiKey[]; max: number }) {
  const [keys, setKeys] = useState(initial);
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"test" | "live">("test");
  const [secret, setSecret] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      {error ? (
        <p role="alert" className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
          {error}
        </p>
      ) : null}

      {secret ? (
        <div role="status" className="rounded-xl border border-green-100 bg-green-50 p-4">
          <p className="font-semibold text-ink">Copy your new key now</p>
          <p className="mt-1 text-sm text-muted">We keep only a scrambled copy, so we cannot show it again. Store it on your server, never in a web page or app.</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-3 text-sm text-white">
            <code>{secret}</code>
          </pre>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={secondary}
              onClick={async () => {
                await navigator.clipboard?.writeText(secret);
                setCopied(true);
              }}
            >
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy key"}
            </button>
            <button type="button" className={secondary} onClick={() => setSecret("")}>
              I have saved it
            </button>
          </div>
        </div>
      ) : null}

      {keys.length ? (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {keys.map((key) => (
            <li key={key.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
                  <span className="truncate">{key.name}</span>
                  <Badge tone={key.mode === "live" ? "success" : "neutral"}>{key.mode === "live" ? "Live" : "Test"}</Badge>
                </p>
                <p className="mt-1 text-sm text-muted">
                  <code>{key.hint}</code> · made {date(key.createdAt)} · {key.lastUsedAt ? `last used ${date(key.lastUsedAt)}` : "not used yet"}
                </p>
              </div>
              {confirm === key.id ? (
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-error px-4 text-sm font-medium text-white disabled:opacity-60"
                    onClick={() =>
                      run(async () => {
                        await siteApi(`/api/developer/keys/${key.id}`, "DELETE");
                        setKeys((list) => list.filter((k) => k.id !== key.id));
                        setConfirm("");
                      })
                    }
                  >
                    Yes, delete key
                  </button>
                  <button type="button" className={secondary} onClick={() => setConfirm("")}>
                    Keep it
                  </button>
                </div>
              ) : (
                <button type="button" className={`${secondary} shrink-0 self-start`} aria-label={`Delete key ${key.name}`} onClick={() => setConfirm(key.id)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {keys.length >= max ? (
        <p className="text-sm text-muted">You have the most keys one account can have ({max}). Delete one to make another.</p>
      ) : (
        <form
          className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              const made = await siteApi<{ key: PublicApiKey; secret: string }>("/api/developer/keys", "POST", { name, mode });
              setKeys((list) => [...list, made.key]);
              setSecret(made.secret);
              setCopied(false);
              setName("");
            });
          }}
        >
          <label className="block text-sm font-medium text-ink">
            Key name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} placeholder="My website" className={field} />
          </label>
          <label className="block text-sm font-medium text-ink">
            Kind of key
            <select value={mode} onChange={(e) => setMode(e.target.value === "live" ? "live" : "test")} className={field}>
              <option value="test">Test: free, sample picture</option>
              <option value="live">Live: real pictures, uses credits</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary-500 px-5 text-[15px] font-medium text-white hover:bg-primary-600 disabled:opacity-60"
          >
            <KeyRound className="size-4" aria-hidden="true" />
            Make key
          </button>
        </form>
      )}
    </div>
  );
}
