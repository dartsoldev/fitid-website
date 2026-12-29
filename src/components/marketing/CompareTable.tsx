import type { ReactNode } from "react";

interface CompareTableProps {
  /** Read out by screen readers. */
  caption: string;
  head: string[];
  /** The first cell of each row is its heading. */
  rows: ReactNode[][];
  className?: string;
}

/** A plain comparison table that scrolls sideways inside its own box on a phone. */
export function CompareTable({ caption, head, rows, className = "" }: CompareTableProps) {
  return (
    <div tabIndex={0} role="region" aria-label={caption} className={`overflow-x-auto rounded-xl border border-line bg-white ${className}`}>
      <table className="w-full min-w-[38rem] text-left text-[15px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface text-sm text-ink">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-4 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line text-muted">
          {rows.map((row, index) => (
            <tr key={index} className="align-top">
              {row.map((cell, column) =>
                column === 0 ? (
                  <th key={column} scope="row" className="px-4 py-3 font-semibold text-ink">
                    {cell}
                  </th>
                ) : (
                  <td key={column} className="px-4 py-3">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
