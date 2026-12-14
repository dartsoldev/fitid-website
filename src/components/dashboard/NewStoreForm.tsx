"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { track } from "@/lib/tracking/client";
import { siteApi } from "./api";

const field = "mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-primary-500";

/** Add a store: a name and the website it runs on. Then go to its page (key and setup line). */
export function NewStoreForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { store } = await siteApi<{ store: { id: string } }>("/api/stores", "POST", { name, domains: [domain] });
      track("store_created");
      router.push(`/dashboard/stores/${store.id}`);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That did not work. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <label className="block text-sm font-medium text-ink">
        Store name
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="My Shop" className={field} />
      </label>
      <label className="block text-sm font-medium text-ink">
        Website address
        <input value={domain} onChange={(e) => setDomain(e.target.value)} required maxLength={253} placeholder="myshop.com" className={field} />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary-500 px-5 text-[15px] font-medium text-white hover:bg-primary-600 disabled:opacity-60"
      >
        <Plus className="size-4" aria-hidden="true" />
        {busy ? "Adding…" : "Add store"}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-error sm:col-span-3">
          {error}
        </p>
      ) : null}
    </form>
  );
}
