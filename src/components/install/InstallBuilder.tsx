"use client";

import { useId, useMemo, useState } from "react";
import { Check, Copy, FileUp } from "lucide-react";
import type { QuickCategory } from "@/lib/size/quick-size";
import { chartSnippet, parseChartCsv, type ChartUnit } from "@/lib/size/store-chart";
import { track } from "@/lib/tracking/client";
import { cn } from "@/lib/utils";

const EXAMPLE_CSV = `size,chest_min,chest_max,waist_min,waist_max
S,86,94,72,80
M,94,102,80,88
L,102,110,88,96
XL,110,118,96,104`;

const TYPES: { value: QuickCategory; label: string; needs: string }[] = [
  { value: "tops", label: "Tops", needs: "chest (or waist)" },
  { value: "bottoms", label: "Bottoms", needs: "waist (or hips)" },
  { value: "dresses", label: "Dresses", needs: "chest (or waist or hips)" },
];

const field = "mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-primary-500";
const label = "block text-sm font-semibold text-ink";

/** Attribute values go inside double quotes in the snippet. */
function attr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export function InstallBuilder({ scriptUrl }: { scriptUrl: string }) {
  const [buttonText, setButtonText] = useState("");
  const [color, setColor] = useState("#243dff");
  const [target, setTarget] = useState("");
  const [image, setImage] = useState("");
  const [variants, setVariants] = useState("");
  const [outfit, setOutfit] = useState("");
  const [storeKey, setStoreKey] = useState("");
  const keyOk = /^tk_[A-Za-z0-9_-]{20,40}$/.test(storeKey.trim());

  const [type, setType] = useState<QuickCategory>("tops");
  const [unit, setUnit] = useState<ChartUnit>("cm");
  const [csv, setCsv] = useState("");
  const ids = useId();

  const script = useMemo(() => {
    const parts = [`<script src="${scriptUrl}"`];
    if (keyOk) parts.push(`data-key="${storeKey.trim()}"`);
    if (buttonText.trim()) parts.push(`data-label="${attr(buttonText.trim())}"`);
    if (/^#[0-9a-f]{6}$/i.test(color) && color.toLowerCase() !== "#243dff") parts.push(`data-color="${color}"`);
    if (target.trim()) parts.push(`data-target="${attr(target.trim())}"`);
    if (image.trim()) parts.push(`data-image="${attr(image.trim())}"`);
    if (variants.trim()) parts.push(`data-variants="${attr(variants.trim())}"`);
    if (outfit.trim()) parts.push(`data-outfit="${attr(outfit.trim())}"`);
    return `${parts.join(" ")} async></script>`;
  }, [scriptUrl, keyOk, storeKey, buttonText, color, target, image, variants, outfit]);

  const parsed = useMemo(() => (csv.trim() ? parseChartCsv(csv, type, unit) : null), [csv, type, unit]);

  return (
    <div className="grid gap-10 [&>*]:min-w-0">
      <section aria-labelledby={`${ids}-script`}>
        <h3 id={`${ids}-script`} className="text-xl font-semibold tracking-tight text-ink">
          1 · Your script line
        </h3>
        <p className="mt-1.5 text-muted">Copy it as it is, or change the options below. Every option can be left empty.</p>
        <CodeBox code={script} label="Copy script line" className="mt-4" />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className={`${label} sm:col-span-2`}>
            Store key <span className="font-normal text-muted">(optional)</span>
            <input value={storeKey} onChange={(event) => setStoreKey(event.target.value.slice(0, 60))} placeholder="tk_..." className={field} />
            <span className="mt-1 block text-xs font-normal text-muted">
              {storeKey.trim() && !keyOk
                ? "That does not look like a store key. Copy it from your store dashboard."
                : "From your store dashboard. With a key, you see how many shoppers try your products on. Without one, the button still works."}
            </span>
          </label>
          <label className={label}>
            Button text
            <input value={buttonText} onChange={(event) => setButtonText(event.target.value.slice(0, 30))} placeholder="See it on me" className={field} />
          </label>
          <label className={label}>
            Button colour
            <span className="mt-1.5 flex items-center gap-3">
              <input type="color" value={color} onChange={(event) => setColor(event.target.value)} aria-label="Button colour" className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
              <span className="text-sm font-normal text-muted">{color}</span>
            </span>
          </label>
          <SelectorField title="Put the button after" hint="For example your Add to cart button. Empty = a floating button in the corner." placeholder="#add-to-cart" value={target} onChange={setTarget} />
          <SelectorField title="Product photo" hint="Empty = found automatically (the largest photo on the page)." placeholder=".product__media img" value={image} onChange={setImage} />
          <SelectorField title="Other colours" hint="Pictures of the same product in other colours. Shoppers can switch at once." placeholder=".swatch img" value={variants} onChange={setVariants} />
          <SelectorField title="Wear it with" hint="Pictures of products that go with this one. Shoppers can add them to the same picture." placeholder=".related img" value={outfit} onChange={setOutfit} />
        </div>
        <p className="mt-3 text-sm text-muted">
          The four boxes above take a CSS selector: the name your theme uses for that part of the page. If you do not know it,
          leave the box empty; the script line works without them.
        </p>
      </section>

      <section aria-labelledby={`${ids}-chart`}>
        <h3 id={`${ids}-chart`} className="text-xl font-semibold tracking-tight text-ink">
          2 · Your size chart <span className="text-base font-normal text-muted">(optional)</span>
        </h3>
        <p className="mt-1.5 text-muted">
          With your chart, shoppers get your real sizes (for example 38 or M) instead of a general guess. Nothing is uploaded:
          the chart is turned into one more line for your page.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={label}>
            This chart is for
            <select value={type} onChange={(event) => setType(event.target.value as QuickCategory)} className={field}>
              {TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} (needs {option.needs})
                </option>
              ))}
            </select>
          </label>
          <label className={label}>
            The numbers are in
            <select value={unit} onChange={(event) => setUnit(event.target.value as ChartUnit)} className={field}>
              <option value="cm">Centimetres</option>
              <option value="in">Inches</option>
            </select>
          </label>
        </div>

        <label className={cn(label, "mt-4")}>
          Paste your chart, or choose a CSV file
          <textarea
            value={csv}
            onChange={(event) => setCsv(event.target.value.slice(0, 5000))}
            rows={6}
            spellCheck={false}
            placeholder={EXAMPLE_CSV}
            className="mt-1.5 w-full rounded-lg border border-line bg-white p-3 font-mono text-sm font-normal text-ink outline-none focus:border-primary-500"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-medium text-ink hover:bg-surface has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-500">
            <FileUp className="size-4" aria-hidden="true" />
            Choose a CSV file
            <input
              type="file"
              accept=".csv,text/csv,text/plain"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file && file.size < 100_000) setCsv((await file.text()).slice(0, 5000));
              }}
            />
          </label>
          <button type="button" onClick={() => setCsv(EXAMPLE_CSV)} className="text-sm font-medium text-primary-500 underline underline-offset-2">
            Fill in an example
          </button>
          <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(EXAMPLE_CSV)}`} download="tryonclick-size-chart-example.csv" className="text-sm font-medium text-primary-500 underline underline-offset-2">
            Download the example file
          </a>
        </div>

        <div aria-live="polite" className="mt-4">
          {parsed?.errors.length ? (
            <ul role="alert" className="grid gap-1 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
              {parsed.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : null}

          {parsed?.chart ? (
            <>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-80 text-left text-sm">
                  <caption className="sr-only">Your size chart as we read it, in centimetres</caption>
                  <thead className="bg-surface text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">Size</th>
                      <th scope="col" className="px-3 py-2 font-medium">Chest (cm)</th>
                      <th scope="col" className="px-3 py-2 font-medium">Waist (cm)</th>
                      <th scope="col" className="px-3 py-2 font-medium">Hips (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.chart.sizes.map((size) => (
                      <tr key={size.size} className="border-t border-line">
                        <th scope="row" className="px-3 py-2 font-semibold text-ink">{size.size}</th>
                        {(["chest", "waist", "hips"] as const).map((area) => (
                          <td key={area} className="px-3 py-2 text-ink">{size[area] ? `${size[area][0]} to ${size[area][1]}` : "–"}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm text-muted">Looks right? Paste this line into the same product page, anywhere above the script line.</p>
              <CodeBox code={chartSnippet(parsed.chart)} label="Copy size chart line" className="mt-2" />
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function SelectorField({ title, hint, placeholder, value, onChange }: { title: string; hint: string; placeholder: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className={label}>
      {title}
      <input value={value} onChange={(event) => onChange(event.target.value.slice(0, 120))} placeholder={placeholder} spellCheck={false} autoCapitalize="off" className={cn(field, "font-mono text-sm")} />
      <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
    </label>
  );
}

function CodeBox({ code, label: buttonLabel, className }: { code: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={cn("rounded-xl border border-line bg-ink", className)}>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-white">
        <code>{code}</code>
      </pre>
      <div className="flex justify-end border-t border-white/10 p-2">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              track("install_line_copied", { what: buttonLabel });
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              /* clipboard blocked: the text can still be selected by hand */
            }
          }}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-sm font-medium text-ink hover:bg-surface"
        >
          {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : buttonLabel}</span>
        </button>
      </div>
    </div>
  );
}
