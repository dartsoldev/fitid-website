import { shapeInfo, type BodyShape } from "@/lib/size/body-shape";

/** A simple dressmaker's form in the proportions of one shape. Decoration only. */
export function ShapeFigure({ shape, className }: { shape: BodyShape; className?: string }) {
  const [top, waist, hips] = shapeInfo[shape].figure;
  const l = (half: number) => 50 - half;
  const r = (half: number) => 50 + half;
  return (
    <svg viewBox="0 0 100 130" className={className} aria-hidden="true" focusable="false">
      <path d="M50 122v6M38 128h24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.45" />
      <path
        d={`M43 6h14v9Q58 20 ${r(top)} 25C${r(top)} 45 ${r(waist)} 48 ${r(waist)} 64S${r(hips)} 84 ${r(hips)} 98Q${r(hips)} 112 ${r(hips - 6)} 121H${l(hips - 6)}Q${l(hips)} 112 ${l(hips)} 98C${l(hips)} 84 ${l(waist)} 80 ${l(waist)} 64S${l(top)} 45 ${l(top)} 25Q42 20 43 15Z`}
        fill="currentColor"
      />
      <path d={`M${l(waist)} 64H${r(waist)}`} stroke="#fff" strokeWidth="1.5" strokeDasharray="4 3" />
    </svg>
  );
}
