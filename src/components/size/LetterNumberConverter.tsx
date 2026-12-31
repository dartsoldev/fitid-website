"use client";

import { useId, useState } from "react";
import {
  cmText,
  euNumbers,
  evenSizes,
  inchesText,
  letterForChest,
  letterForNumber,
  letterForWaist,
  listText,
  MEN_CHESTS,
  MEN_WAISTS,
  menLetter,
  menLetters,
  ukNumbers,
  WOMEN_NUMBERS,
  womenLetter,
  womenLetters,
  type Inches,
} from "@/lib/size/letter-number";
import { cn } from "@/lib/utils";

const field = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3 text-base text-ink focus:border-primary-500";

type Who = "women" | "men";
type WomenKnow = "number" | "letter";
type MenKnow = "letter" | "chest" | "waist";

function Toggle<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full border border-line bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn("h-9 flex-1 rounded-full px-3 text-sm font-medium transition-colors", value === option.value ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function Fits({ rows }: { rows: [label: string, range: Inches][] }) {
  return (
    <dl className="mt-4 grid gap-2 sm:grid-cols-3">
      {rows.map(([label, range]) => (
        <div key={label} className="rounded-xl bg-surface p-3">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 text-[15px] font-semibold text-ink">{inchesText(range)}</dd>
          <dd className="text-xs text-muted">{cmText(range)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Letter sizes to number sizes and back, for women and men. Nothing leaves the browser. */
export function LetterNumberConverter() {
  const id = useId();
  const [who, setWho] = useState<Who>("women");
  const [womenKnow, setWomenKnow] = useState<WomenKnow>("number");
  const [menKnow, setMenKnow] = useState<MenKnow>("letter");
  const [number, setNumber] = useState("8");
  const [letter, setLetter] = useState("M");
  const [menSize, setMenSize] = useState("L");
  const [chest, setChest] = useState("40");
  const [waist, setWaist] = useState("34");

  const woman = womenKnow === "number" ? letterForNumber(Number(number)) : womenLetter(letter);
  const man = menKnow === "letter" ? menLetter(menSize) : menKnow === "chest" ? letterForChest(Number(chest)) : letterForWaist(Number(waist));

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Sizes for" value={who} onChange={setWho} options={[{ value: "women", label: "Women" }, { value: "men", label: "Men" }]} />
        {who === "women" ? (
          <Toggle label="What you know" value={womenKnow} onChange={setWomenKnow} options={[{ value: "number", label: "I know my number" }, { value: "letter", label: "I know my letter" }]} />
        ) : (
          <Toggle label="What you know" value={menKnow} onChange={setMenKnow} options={[{ value: "letter", label: "Letter" }, { value: "chest", label: "Chest" }, { value: "waist", label: "Waist" }]} />
        )}
      </div>

      <div className="mt-5 max-w-xs">
        {who === "women" && womenKnow === "number" ? (
          <label htmlFor={`${id}-number`} className="block text-sm font-semibold text-ink">
            Your US number size
            <select id={`${id}-number`} value={number} onChange={(event) => setNumber(event.target.value)} className={field}>
              {WOMEN_NUMBERS.map((size) => (
                <option key={size} value={size}>
                  US {size} (UK {size + 4}, EU {size + 32})
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {who === "women" && womenKnow === "letter" ? (
          <label htmlFor={`${id}-letter`} className="block text-sm font-semibold text-ink">
            Your letter size
            <select id={`${id}-letter`} value={letter} onChange={(event) => setLetter(event.target.value)} className={field}>
              {womenLetters.map((row) => (
                <option key={row.letter} value={row.letter}>
                  {row.letter}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {who === "men" && menKnow === "letter" ? (
          <label htmlFor={`${id}-men`} className="block text-sm font-semibold text-ink">
            Your letter size
            <select id={`${id}-men`} value={menSize} onChange={(event) => setMenSize(event.target.value)} className={field}>
              {menLetters.map((row) => (
                <option key={row.letter} value={row.letter}>
                  {row.letter}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {who === "men" && menKnow === "chest" ? (
          <label htmlFor={`${id}-chest`} className="block text-sm font-semibold text-ink">
            Your chest or jacket size (inches)
            <select id={`${id}-chest`} value={chest} onChange={(event) => setChest(event.target.value)} className={field}>
              {MEN_CHESTS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {who === "men" && menKnow === "waist" ? (
          <label htmlFor={`${id}-waist`} className="block text-sm font-semibold text-ink">
            Your trouser waist size (inches)
            <select id={`${id}-waist`} value={waist} onChange={(event) => setWaist(event.target.value)} className={field}>
              {MEN_WAISTS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div aria-live="polite" className="mt-6">
        {who === "women" && woman ? (
          <>
            <div className="rounded-xl bg-primary-500 p-5 text-white">
              {womenKnow === "number" ? (
                <>
                  <p className="text-sm opacity-90">A US size {number} is a</p>
                  <p className="mt-1 text-5xl font-semibold tracking-tight">{woman.letter}</p>
                  <p className="mt-1 text-sm opacity-90">
                    {woman.letter} covers US {woman.us.join(" and ")}
                    {number === "0" ? ". Some brands call a 0 an XXS." : "."}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm opacity-90">A women&apos;s {woman.letter} is a US size</p>
                  <p className="mt-1 text-5xl font-semibold tracking-tight">{listText(woman.us)}</p>
                  <p className="mt-1 text-sm opacity-90">
                    UK {listText(ukNumbers(woman.us))} · EU {listText(euNumbers(woman.us))}
                  </p>
                </>
              )}
            </div>
            <Fits
              rows={[
                ["Bust", woman.bust],
                ["Waist", woman.waist],
                ["Hips", woman.hips],
              ]}
            />
          </>
        ) : null}

        {who === "men" && man ? (
          <>
            <div className="rounded-xl bg-primary-500 p-5 text-white">
              {menKnow === "letter" ? (
                <>
                  <p className="text-sm opacity-90">A men&apos;s {man.letter} is usually</p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Jacket {listText(evenSizes(man.chest))}</p>
                  <p className="mt-1 text-lg font-medium">Trouser waist {listText(evenSizes(man.waist))}</p>
                </>
              ) : (
                <>
                  <p className="text-sm opacity-90">
                    A {menKnow === "chest" ? `${chest} inch chest` : `${waist} inch waist`} is usually a men&apos;s
                  </p>
                  <p className="mt-1 text-5xl font-semibold tracking-tight">{man.letter}</p>
                  <p className="mt-1 text-sm opacity-90">{menKnow === "chest" ? "in tops, shirts and jackets" : "in trousers and shorts"}</p>
                </>
              )}
            </div>
            <Fits
              rows={[
                ["Chest", man.chest],
                ["Waist", man.waist],
                ["Hips", man.hips],
              ]}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
