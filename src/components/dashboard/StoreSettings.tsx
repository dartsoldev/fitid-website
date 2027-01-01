"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, Pause, Play, Trash2 } from "lucide-react";
import type { PublicStore } from "@/lib/stores";
import { track } from "@/lib/tracking/client";
import { siteApi } from "./api";

interface PlanOffer {
  id: "starter" | "growth" | "pro";
  name: string;
  price: string;
  monthlyTryOns: number | null;
}

const card = "rounded-2xl border border-line bg-white p-5 sm:p-6";
const field = "mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-primary-500";
const secondary = "inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-surface disabled:opacity-60";

export function CopyText({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={secondary}
      onClick={async () => {
        await navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      {copied ? "Copied" : label}
    </button>
  );
}

/** Everything a store owner changes on one store: key, setup line, addresses, plan, pause, delete. */
export function StoreSettings({
  store: initial,
  scriptUrl,
  plansOpen,
  offers,
}: {
  store: PublicStore;
  scriptUrl: string;
  plansOpen: boolean;
  offers: PlanOffer[];
}) {
  const router = useRouter();
  const [store, setStore] = useState(initial);
  const [name, setName] = useState(initial.name);
  const [domains, setDomains] = useState(initial.domains.join(", "));
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState<"" | "key" | "delete">("");

  const line = `<script src="${scriptUrl}" data-key="${store.key}" async></script>`;
  const hasPaidPlan = store.plan !== "early_access" && store.subscriptionStatus !== null && store.subscriptionStatus !== "canceled";

  async function run(name: string, action: () => Promise<void>) {
    setBusy(name);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That did not work. Please try again.");
    } finally {
      setBusy("");
    }
  }

  const goTo = (url: string) => {
    // Stripe's checkout and billing pages live on Stripe's own site.
    window.location.assign(url);
  };

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      {error ? (
        <p role="alert" className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-success">
          {notice}
        </p>
      ) : null}

      <section aria-labelledby="setup-title" className={card}>
        <h2 id="setup-title" className="text-lg font-semibold text-ink">
          Your setup line
        </h2>
        <p className="mt-1 text-[15px] text-muted">
          Paste this on your product pages (the <a href="/install" className="text-primary-500 underline underline-offset-2">install page</a> shows where on
          Shopify, WooCommerce and other sites). Try-ons made through it are counted for this store.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-ink p-4 text-sm text-white">
          <code>{line}</code>
        </pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyText text={line} label="Copy line" />
          <CopyText text={store.key} label="Copy key only" />
          {confirm === "key" ? (
            <>
              <button
                type="button"
                className={secondary}
                disabled={Boolean(busy)}
                onClick={() =>
                  run("key", async () => {
                    const { store: next } = await siteApi<{ store: PublicStore }>(`/api/stores/${store.id}/key`, "POST");
                    setStore(next);
                    setConfirm("");
                    setNotice("New key made. Update the line on your store: the old key no longer counts.");
                  })
                }
              >
                <KeyRound className="size-4" aria-hidden="true" />
                Yes, make a new key
              </button>
              <button type="button" className={secondary} onClick={() => setConfirm("")}>
                Keep this key
              </button>
            </>
          ) : (
            <button type="button" className={secondary} onClick={() => setConfirm("key")}>
              <KeyRound className="size-4" aria-hidden="true" />
              Make a new key
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-muted">
          The key is not a password: it is visible in your page, like a map key. It only counts on your own website addresses below.
        </p>
      </section>

      <section aria-labelledby="details-title" className={card}>
        <h2 id="details-title" className="text-lg font-semibold text-ink">
          Store details
        </h2>
        <form
          className="mt-4 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void run("save", async () => {
              const { store: next } = await siteApi<{ store: PublicStore }>(`/api/stores/${store.id}`, "PATCH", { name, domains });
              setStore(next);
              setDomains(next.domains.join(", "));
              setNotice("Saved.");
              router.refresh();
            });
          }}
        >
          <label className="block text-sm font-medium text-ink">
            Store name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} className={field} />
          </label>
          <label className="block text-sm font-medium text-ink">
            Website addresses (separate with commas)
            <input value={domains} onChange={(e) => setDomains(e.target.value)} required className={field} />
            <span className="mt-1 block text-xs font-normal text-muted">Subdomains are included: shop.com also covers www.shop.com and eu.shop.com.</span>
          </label>
          <div>
            <button type="submit" disabled={Boolean(busy)} className="inline-flex h-10 items-center rounded-lg bg-primary-500 px-5 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-60">
              {busy === "save" ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </section>

      <section id="plan" aria-labelledby="plan-title" className={card}>
        <h2 id="plan-title" className="text-lg font-semibold text-ink">
          Plan
        </h2>
        <p className="mt-1 text-[15px] text-muted">
          Current plan: <strong className="text-ink">{store.planName}</strong>
          {store.subscriptionStatus && store.subscriptionStatus !== "active" ? ` (payment status: ${store.subscriptionStatus.replace("_", " ")})` : ""}
        </p>
        {hasPaidPlan ? (
          <button
            type="button"
            disabled={Boolean(busy)}
            className={`${secondary} mt-4`}
            onClick={() =>
              run("portal", async () => {
                const { url } = await siteApi<{ url: string }>("/api/billing/portal", "POST", { storeId: store.id });
                goTo(url);
              })
            }
          >
            {busy === "portal" ? "Opening…" : "Manage plan, card or cancel"}
          </button>
        ) : plansOpen && offers.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {offers.map((offer) => (
              <li key={offer.id} className="rounded-xl border border-line p-4">
                <p className="font-semibold text-ink">{offer.name}</p>
                <p className="mt-1 text-2xl font-semibold text-ink">{offer.price || "See price at checkout"}</p>
                <p className="mt-1 text-sm text-muted">{offer.monthlyTryOns ? `${offer.monthlyTryOns.toLocaleString("en-US")} try-ons a month` : "No monthly cap"}</p>
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  className="mt-3 inline-flex h-10 items-center rounded-lg bg-primary-500 px-4 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-60"
                  onClick={() =>
                    run(offer.id, async () => {
                      const { url } = await siteApi<{ url: string }>("/api/billing/store-plan", "POST", { storeId: store.id, plan: offer.id });
                      track("begin_checkout", { item: offer.id });
                      goTo(url);
                    })
                  }
                >
                  {busy === offer.id ? "Opening…" : `Choose ${offer.name}`}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[15px] text-muted">Early access is free. Paid plans will open later, and prices will be published before anyone is charged.</p>
        )}
      </section>

      <section aria-labelledby="danger-title" className={card}>
        <h2 id="danger-title" className="text-lg font-semibold text-ink">
          Pause or delete
        </h2>
        <p className="mt-1 text-[15px] text-muted">
          {store.status === "paused"
            ? "This store is paused: try-ons on your site still work for shoppers, but are no longer counted for this store."
            : "Pausing stops counting try-ons for this store. Shoppers can still use the button."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={Boolean(busy)}
            className={secondary}
            onClick={() =>
              run("pause", async () => {
                const { store: next } = await siteApi<{ store: PublicStore }>(`/api/stores/${store.id}`, "PATCH", {
                  status: store.status === "paused" ? "active" : "paused",
                });
                setStore(next);
                router.refresh();
              })
            }
          >
            {store.status === "paused" ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
            {store.status === "paused" ? "Resume" : "Pause"}
          </button>
          {confirm === "delete" ? (
            <>
              <button
                type="button"
                disabled={Boolean(busy)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-error px-4 text-sm font-medium text-white disabled:opacity-60"
                onClick={() =>
                  run("delete", async () => {
                    await siteApi(`/api/stores/${store.id}`, "DELETE");
                    router.push("/dashboard");
                    router.refresh();
                  })
                }
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Yes, delete this store
              </button>
              <button type="button" className={secondary} onClick={() => setConfirm("")}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-error hover:bg-error/5" onClick={() => setConfirm("delete")}>
              <Trash2 className="size-4" aria-hidden="true" />
              Delete store
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
