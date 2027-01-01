import { Download, Search } from "lucide-react";
import type { PublicLead } from "@/lib/stores/leads";
import { DeleteLeadButton } from "./DeleteLeadButton";

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** The store's "Email me this look" list: search, CSV download and delete. */
export function ShopperEmails({
  storeId,
  leads,
  total,
  marketing,
  query,
  emailOn,
}: {
  storeId: string;
  leads: PublicLead[];
  total: number;
  marketing: number;
  query: string;
  emailOn: boolean;
}) {
  return (
    <section aria-labelledby="emails-title" className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="emails-title" className="text-lg font-semibold text-ink">
            Shopper emails
          </h2>
          <p className="mt-1 text-sm text-muted">
            {total.toLocaleString("en-US")} {total === 1 ? "shopper" : "shoppers"} asked for their picture by email.{" "}
            {marketing.toLocaleString("en-US")} agreed to get your news and offers.
          </p>
        </div>
        {total ? (
          <a
            href={`/api/stores/${storeId}/leads`}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-surface"
          >
            <Download className="size-4" aria-hidden="true" />
            Download CSV
          </a>
        ) : null}
      </div>

      {!emailOn ? (
        <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm text-muted">
          The &ldquo;Email me this look&rdquo; box appears in your try-on window once Tryonclick&apos;s email sending is switched on.
        </p>
      ) : null}

      {total ? (
        <>
          <form method="get" className="mt-4 flex gap-2" role="search">
            <label htmlFor="emails-search" className="sr-only">
              Search emails
            </label>
            <input
              id="emails-search"
              name="q"
              defaultValue={query}
              placeholder="Search by email"
              className="h-10 flex-1 rounded-lg border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-primary-500"
            />
            <button type="submit" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-white">
              <Search className="size-4" aria-hidden="true" />
              Search
            </button>
          </form>
          {leads.length ? (
            <ul className="mt-3 divide-y divide-line">
              {leads.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] text-ink">{lead.email}</p>
                    <p className="text-xs text-muted">
                      {date.format(new Date(lead.createdAt))} · {lead.unsubscribed ? "Unsubscribed" : lead.marketing ? "Agreed to marketing emails" : "Picture only, no marketing"}
                    </p>
                  </div>
                  <DeleteLeadButton storeId={storeId} leadId={lead.id} email={lead.email} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">No email matches &ldquo;{query}&rdquo;.</p>
          )}
          <p className="mt-3 text-xs text-muted">
            Only email shoppers who agreed to marketing, and honour unsubscribes. The CSV shows each yes with its exact wording and time.
          </p>
        </>
      ) : null}
    </section>
  );
}
