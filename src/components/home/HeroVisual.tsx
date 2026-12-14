import Image from "next/image";
import { siteConfig } from "@/config/site";

/**
 * Hero visual slot.
 *
 * When a real product screenshot is configured (NEXT_PUBLIC_HERO_SCREENSHOT)
 * it is rendered inside a frame. Otherwise an animated illustration shows the
 * idea: pick a garment, see it on you, get a size. It is clearly a drawing,
 * not a fake screenshot. Animations are pure CSS (see globals.css, "hv-")
 * and stop for visitors who prefer reduced motion.
 */
export function HeroVisual() {
  const screenshot = siteConfig.assets.heroScreenshot;

  if (screenshot) {
    return (
      <div className="relative mx-auto w-full max-w-md lg:max-w-none">
        <div className="relative rounded-[1.75rem] border border-line bg-surface p-3 shadow-card sm:p-4">
          <div className="relative overflow-hidden rounded-[1.25rem] border border-line bg-white">
            <Image
              src={screenshot}
              alt="Tryonclick app showing a virtual try-on result and size guidance"
              width={1080}
              height={1350}
              priority
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 28rem, 100vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <TryOnIllustration />
    </div>
  );
}

const SKIN = "#F1C7A7";
const HAIR = "#1F2937";

/** Small T-shirt used on the garment cards. */
function Tee({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M14 6 Q30 14 46 6 L58 15 L52 27 L45 23 V54 H15 V23 L8 27 L2 15 Z"
      fill={fill}
    />
  );
}

function Sparkle({ x, y, size, className }: { x: number; y: number; size: number; className: string }) {
  return (
    <path
      className={className}
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 -10 C1.5 -3 3 -1.5 10 0 C3 1.5 1.5 3 0 10 C-1.5 3 -3 1.5 -10 0 C-3 -1.5 -1.5 -3 0 -10 Z"
      fill="#243DFF"
    />
  );
}

function TryOnIllustration() {
  return (
    <svg
      viewBox="0 0 540 520"
      className="h-auto w-full"
      role="img"
      aria-label="Illustration: choosing a garment, seeing it on a person, and getting a suggested size"
    >
      <defs>
        <linearGradient id="hv-photo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EEF1FF" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="hv-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#243DFF" stopOpacity="0" />
          <stop offset="1" stopColor="#243DFF" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id="hv-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#AEB9FF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#AEB9FF" stopOpacity="0" />
        </radialGradient>
        <filter id="hv-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#111827" floodOpacity="0.10" />
        </filter>
        <clipPath id="hv-clip">
          <rect x="172" y="52" width="216" height="396" rx="22" />
        </clipPath>
      </defs>

      {/* Soft glow behind everything */}
      <circle cx="280" cy="250" r="240" fill="url(#hv-glow)" />

      {/* Photo card with the person */}
      <g className="hv-float-slow">
        <rect x="160" y="40" width="240" height="420" rx="32" fill="#FFFFFF" stroke="#E5E7EB" filter="url(#hv-shadow)" />
        <g clipPath="url(#hv-clip)">
          <rect x="172" y="52" width="216" height="396" fill="url(#hv-photo)" />
          {/* floor shadow */}
          <ellipse cx="280" cy="446" rx="78" ry="10" fill="#CFD6FF" opacity="0.7" />

          {/* arms */}
          <rect x="197" y="226" width="17" height="96" rx="8.5" fill={SKIN} />
          <rect x="346" y="226" width="17" height="96" rx="8.5" fill={SKIN} />
          {/* trousers */}
          <path d="M234 312 H326 L322 440 H290 L280 348 L270 440 H238 Z" fill="#273043" />
          {/* neck + head */}
          <rect x="270" y="150" width="20" height="26" rx="6" fill={SKIN} />
          <circle cx="280" cy="128" r="30" fill={SKIN} />
          <path d="M250 126 C248 96 312 92 310 126 C302 112 262 110 250 126 Z" fill={HAIR} />

          {/* the garment being tried on: colour changes in step with the cards */}
          <path
            className="hv-shirt"
            d="M232 176 Q280 198 328 176 L368 204 L352 242 L328 228 V318 Q280 328 232 318 V228 L208 242 L192 204 Z"
            fill="#243DFF"
          />
          <path d="M258 180 Q280 200 302 180" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />

          {/* scanning beam */}
          <g className="hv-scan">
            <rect x="172" y="-40" width="216" height="40" fill="url(#hv-beam)" />
            <rect x="172" y="-1.5" width="216" height="3" rx="1.5" fill="#243DFF" />
          </g>
        </g>
      </g>

      {/* Garment cards */}
      <g className="hv-float">
        {[
          { y: 78, fill: "#243DFF", ring: "hv-pick-1" },
          { y: 198, fill: "#F97362", ring: "hv-pick-2" },
          { y: 318, fill: "#12A594", ring: "hv-pick-3" },
        ].map((card) => (
          <g key={card.y}>
            <rect x="30" y={card.y} width="100" height="100" rx="22" fill="#FFFFFF" stroke="#E5E7EB" filter="url(#hv-shadow)" />
            <rect className={card.ring} x="30" y={card.y} width="100" height="100" rx="22" fill="none" stroke="#243DFF" strokeWidth="3" />
            <Tee x={50} y={card.y + 20} fill={card.fill} />
          </g>
        ))}
      </g>

      {/* "Ready" pill */}
      <g className="hv-float-delay">
        <rect x="372" y="66" width="140" height="44" rx="22" fill="#FFFFFF" stroke="#E5E7EB" filter="url(#hv-shadow)" />
        <circle cx="396" cy="88" r="11" fill="#16A34A" />
        <path d="M391 88.5 L394.6 92 L401.5 84.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="416" y="93" fontSize="14" fontWeight="600" fill="#111827">
          Try-on ready
        </text>
      </g>

      {/* Size card */}
      <g className="hv-float">
        <rect x="372" y="316" width="150" height="112" rx="22" fill="#FFFFFF" stroke="#E5E7EB" filter="url(#hv-shadow)" />
        <text x="390" y="346" fontSize="12" fontWeight="600" fill="#6B7280" letterSpacing="0.6">
          SUGGESTED SIZE
        </text>
        {["S", "M", "L"].map((size, index) => {
          const x = 390 + index * 40;
          const active = size === "M";
          return (
            <g key={size} className={active ? "hv-size" : undefined}>
              <rect x={x} y="362" width="34" height="40" rx="10" fill={active ? "#243DFF" : "#FFFFFF"} stroke={active ? "#243DFF" : "#E5E7EB"} />
              <text x={x + 17} y="387" fontSize="14" fontWeight="600" textAnchor="middle" fill={active ? "#FFFFFF" : "#6B7280"}>
                {size}
              </text>
            </g>
          );
        })}
      </g>

      <Sparkle x={150} y={60} size={1.1} className="hv-twinkle" />
      <Sparkle x={430} y={250} size={0.8} className="hv-twinkle hv-twinkle-2" />
      <Sparkle x={130} y={458} size={0.65} className="hv-twinkle hv-twinkle-3" />
    </svg>
  );
}
