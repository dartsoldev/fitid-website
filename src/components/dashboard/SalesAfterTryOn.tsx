import { formatMoney } from "@/lib/billing/packs";
import { ATTRIBUTION_DAYS, compareRates, SALES_WINDOW_DAYS, thankYouLine, type SalesNumbers } from "@/lib/stores/sales-rules";
import { CopyText } from "./StoreSettings";

function percent(value: number | null): string {
  return value === null ? "–" : `${value.toLocaleString("en-US")}%`;
}

/** The store's proof: shoppers who tried products on, how many bought, and what it earned. */
export function SalesAfterTryOn({ numbers, scriptUrl, storeKey }: { numbers: SalesNumbers; scriptUrl: string; storeKey: string }) {
  const rates = compareRates(numbers);
  const line = thankYouLine(scriptUrl, storeKey);
  const revenue = numbers.revenueAfterTryOn.length
    ? numbers.revenueAfterTryOn.map((row) => formatMoney(row.cents, row.currency)).join(" + ")
    : formatMoney(0);
  const stats = [
    { label: "Shoppers who tried it on", value: numbers.triedVisitors.toLocaleString("en-US") },
    { label: "Orders after a try-on", value: numbers.ordersAfterTryOn.toLocaleString("en-US") },
    { label: "Sales after a try-on", value: revenue },
  ];
  const noOrdersYet = numbers.orders === 0;

  return (
    <section aria-labelledby="sales-title" className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id="sales-title" className="text-lg font-semibold text-ink">
        Sales after a try-on
      </h2>
      <p className="mt-1 text-sm text-muted">Last {SALES_WINDOW_DAYS} days.</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-surface p-3">
            <dt className="text-xs text-muted">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-ink">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4">
        <table className="w-full text-left text-[13px] sm:text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-2 pr-2 sm:pr-3 font-medium">Shoppers</th>
              <th className="py-2 pr-2 sm:pr-3 font-medium">How many</th>
              <th className="py-2 pr-2 sm:pr-3 font-medium">Bought</th>
              <th className="py-2 font-medium">Rate</th>
            </tr>
          </thead>
          <tbody className="text-ink">
            <tr className="border-t border-line">
              <td className="py-2 pr-2 sm:pr-3">Tried it on</td>
              <td className="py-2 pr-2 sm:pr-3">{numbers.triedVisitors.toLocaleString("en-US")}</td>
              <td className="py-2 pr-2 sm:pr-3">{numbers.buyersAfterTryOn.toLocaleString("en-US")}</td>
              <td className="py-2 font-semibold">{percent(rates.withTryOn)}</td>
            </tr>
            <tr className="border-t border-line">
              <td className="py-2 pr-2 sm:pr-3">Did not try it on</td>
              <td className="py-2 pr-2 sm:pr-3">{Math.max(0, numbers.visitors - numbers.triedVisitors).toLocaleString("en-US")}</td>
              <td className="py-2 pr-2 sm:pr-3">{numbers.buyersWithoutTryOn.toLocaleString("en-US")}</td>
              <td className="py-2 font-semibold">{percent(rates.withoutTryOn)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">
        {numbers.ordersWithTriedProduct.toLocaleString("en-US")} of the orders after a try-on included a product the shopper tried. An order counts as
        &ldquo;after a try-on&rdquo; when the same shopper made a try-on in your store in the {ATTRIBUTION_DAYS} days before it. Shoppers are counted
        on the pages that show your button. These are signs, not proof: shoppers who try things on may be keener to buy anyway.
      </p>

      <h3 className="mt-6 text-base font-semibold text-ink">{noOrdersYet ? "Start counting orders" : "Your thank-you page line"}</h3>
      <p className="mt-1 text-[15px] text-muted">
        Paste this on your order confirmation (thank-you) page. Put in the order&apos;s number and total, and, if you can, the product page links
        separated by commas. It shows nothing to the shopper. The Tryonclick WooCommerce plugin adds it for you.
      </p>
      <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-4 text-sm text-white">
        <code>{line}</code>
      </pre>
      <div className="mt-3">
        <CopyText text={line} label="Copy thank-you line" />
      </div>
      <p className="mt-3 text-xs text-muted">
        We receive the order number, total, currency and product links only: never names, emails, addresses or card details. Mention Tryonclick in your
        store&apos;s privacy policy.
      </p>
    </section>
  );
}
