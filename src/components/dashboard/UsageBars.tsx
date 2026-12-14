/** A plain bar chart of try-ons per day. Server-rendered, no chart library. */
export function UsageBars({ days, label }: { days: { day: string; tryOns: number }[]; label: string }) {
  const max = Math.max(1, ...days.map((d) => d.tryOns));
  const total = days.reduce((sum, d) => sum + d.tryOns, 0);
  const short = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return (
    <figure>
      <div role="img" aria-label={`${label}: ${total} try-ons in ${days.length} days`} className="flex h-32 items-end gap-[3px]">
        {days.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end">
            <div
              className={d.tryOns ? "w-full rounded-t bg-primary-500" : "w-full rounded-t bg-line"}
              style={{ height: d.tryOns ? `${Math.max(6, (d.tryOns / max) * 100)}%` : "3px" }}
            />
            <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-xs text-white group-hover:block">
              {short(d.day)}: {d.tryOns}
            </span>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-muted">
        <span>{days[0] ? short(days[0].day) : ""}</span>
        <span>{days.at(-1) ? short(days.at(-1)!.day) : ""}</span>
      </figcaption>
    </figure>
  );
}
