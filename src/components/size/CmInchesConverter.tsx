"use client";

import { useId, useState } from "react";
import { cmToInches, feetAndInches, inchesToCm, mensTrousersForWaist, readNumber, tapeInches, womensJeansForWaist } from "@/lib/size/cm-inches";
import { cn } from "@/lib/utils";

type Part = "waist" | "chest" | "hips" | "inseam" | "height";

const PARTS: { value: Part; label: string }[] = [
  { value: "waist", label: "Waist" },
  { value: "chest", label: "Chest" },
  { value: "hips", label: "Hips" },
  { value: "inseam", label: "Inside leg" },
  { value: "height", label: "Height" },
];

const box = "mt-1.5 h-14 w-full rounded-lg border border-line bg-white px-3 text-2xl font-semibold text-ink focus:border-primary-500";

/** Type centimetres or inches; the other box follows. Nothing leaves the browser. */
export function CmInchesConverter({ startCm = "90" }: { startCm?: string }) {
  const id = useId();
  const [part, setPart] = useState<Part>("waist");
  const [cm, setCm] = useState(startCm);
  const [inches, setInches] = useState(() => String(cmToInches(Number(startCm))));

  const typeCm = (text: string) => {
    setCm(text.slice(0, 7));
    const value = readNumber(text);
    setInches(value === null ? "" : String(cmToInches(value)));
  };
  const typeInches = (text: string) => {
    setInches(text.slice(0, 7));
    const value = readNumber(text);
    setCm(value === null ? "" : String(inchesToCm(value)));
  };

  const cmValue = readNumber(cm);
  const exactInches = cmValue === null ? null : cmValue / 2.54;
  const jeans = part === "waist" && exactInches !== null ? womensJeansForWaist(exactInches) : null;
  const trousers = part === "waist" && exactInches !== null ? mensTrousersForWaist(exactInches) : null;

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div role="group" aria-label="What are you measuring?" className="flex flex-wrap gap-2">
        {PARTS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={part === option.value}
            onClick={() => setPart(option.value)}
            className={cn(
              "h-10 rounded-full border px-4 text-sm font-medium transition-colors",
              part === option.value ? "border-primary-500 bg-primary-500 text-white" : "border-line bg-white text-ink hover:border-primary-300",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label htmlFor={`${id}-cm`} className="block text-sm font-semibold text-ink">
          Centimetres (cm)
          <input id={`${id}-cm`} type="text" inputMode="decimal" value={cm} onChange={(event) => typeCm(event.target.value)} className={box} />
        </label>
        <label htmlFor={`${id}-in`} className="block text-sm font-semibold text-ink">
          Inches (in)
          <input id={`${id}-in`} type="text" inputMode="decimal" value={inches} onChange={(event) => typeInches(event.target.value)} className={box} />
        </label>
      </div>

      <div aria-live="polite" className="mt-5 rounded-xl bg-surface px-4 py-3 text-[15px] leading-relaxed text-muted">
        {cmValue === null || exactInches === null ? (
          <p>Type a number in either box.</p>
        ) : (
          <>
            <p>
              <strong className="text-ink">
                {cm.trim().replace(",", ".")} cm = {cmToInches(cmValue)} inches
              </strong>
              . On a tape measure that is about {tapeInches(exactInches)} in.
              {part === "height" ? ` As a height, that is ${feetAndInches(cmValue)}.` : ""}
            </p>
            {part === "waist" ? (
              <p className="mt-2">
                {trousers ? `Men's trousers: usually a US and UK ${trousers.us}, or an EU ${trousers.eu}. ` : ""}
                {jeans ? `Women's jeans: usually a ${jeans.jeans} (US ${jeans.us}).` : ""}
                {!trousers && !jeans ? "This waist is outside our size charts, so check the brand's own chart." : ""}
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
