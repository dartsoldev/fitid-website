import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = "Tryonclick: AI virtual try-on for online clothing stores";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social share image for all pages without a custom one. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#ffffff",
          color: "#111827",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="64" height="64" viewBox="6 6 68 68">
            <path
              d="M10 24v-8a6 6 0 0 1 6-6h8M56 10h8a6 6 0 0 1 6 6v8M70 56v8a6 6 0 0 1-6 6h-8M24 70h-8a6 6 0 0 1-6-6v-8"
              stroke="#111827"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M31 22l-13 8 5 10 6-3v22h22V37l6 3 5-10-13-8c-2 6-16 6-18 0z" fill="#243DFF" />
          </svg>
          <div style={{ display: "flex", fontSize: 42, fontWeight: 600, letterSpacing: -1 }}>
            <span>Try</span>
            <span style={{ color: "#243DFF" }}>on</span>
            <span>click</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: -2.5, lineHeight: 1.05, maxWidth: 1000 }}>
            See clothes on yourself before you buy.
          </div>
          <div style={{ fontSize: 30, color: "#6B7280", maxWidth: 960, lineHeight: 1.35 }}>
            AI virtual try-on for online clothing stores. Works on Shopify, WooCommerce and any website.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: "#6B7280" }}>
          <span>One photo. Under a minute.</span>
          <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    size,
  );
}
