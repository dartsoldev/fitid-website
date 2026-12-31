"use client";

import { useId, useState } from "react";
import { convertSize, convertTable, convertTables, regionLabels, type ConvertKind, type Region } from "@/lib/size/convert";

const field = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-ink focus:border-primary-500";

/**
 * Pick a type, a country and a size; see the same size everywhere else. Nothing leaves the browser.
 * `start` sets what is chosen when the page opens (for pages about one direction, such as UK to US).
 */
export function SizeConverter({ start }: { start?: { kind?: ConvertKind; region?: Region; size?: string } } = {}) {
  const id = useId();
  const [kind, setKind] = useState<ConvertKind>(start?.kind ?? "women");
  const [region, setRegion] = useState<Region>(start?.region ?? "us");
  const [size, setSize] = useState(start?.size ?? "6");

  const table = convertTable(kind);
  const row = convertSize(kind, region, size) ?? table.rows[0]!;

  // Keep the same real size when the type or the country changes, or start in the middle.
  function changeKind(next: ConvertKind) {
    const target = convertTable(next);
    const nextRegion = target.regions.includes(region) ? region : "us";
    setKind(next);
    setRegion(nextRegion);
    setSize(target.rows[Math.floor(target.rows.length / 2)]![nextRegion]!);
  }
  function changeRegion(next: Region) {
    setRegion(next);
    setSize(row[next]!);
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <label htmlFor={`${id}-kind`} className="block text-sm font-semibold text-ink">
          What are you buying?
          <select id={`${id}-kind`} value={kind} onChange={(event) => changeKind(event.target.value as ConvertKind)} className={field}>
            {convertTables.map((option) => (
              <option key={option.kind} value={option.kind}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor={`${id}-region`} className="block text-sm font-semibold text-ink">
          Size you know
          <select id={`${id}-region`} value={region} onChange={(event) => changeRegion(event.target.value as Region)} className={field}>
            {table.regions.map((option) => (
              <option key={option} value={option}>
                {regionLabels[option]} size
              </option>
            ))}
          </select>
        </label>
        <label htmlFor={`${id}-size`} className="block text-sm font-semibold text-ink">
          Your size
          <select id={`${id}-size`} value={row[region]} onChange={(event) => setSize(event.target.value)} className={field}>
            {table.rows.map((option) => (
              <option key={option[region]} value={option[region]}>
                {option[region]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <dl aria-live="polite" className="mt-6 flex flex-wrap gap-3">
        {table.regions.map((option) => (
          <div key={option} className={`min-w-24 flex-1 rounded-xl p-4 text-center ${option === region ? "bg-primary-500 text-white" : "bg-surface text-ink"}`}>
            <dt className="text-sm">{regionLabels[option]}</dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight">{row[option]}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">{table.rule}</p>
    </div>
  );
}
