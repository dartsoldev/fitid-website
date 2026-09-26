import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = "FitID — Your fit. Everywhere.";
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
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#243DFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="36" height="36" viewBox="0 0 32 32">
              <path d="M10 9.5h12M10 9.5v13M10 16h8" stroke="#fff" strokeWidth="2.75" strokeLinecap="round" fill="none" />
              <circle cx="22" cy="22.5" r="2" fill="#fff" />
            </svg>
          </div>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: -2.5, lineHeight: 1.05, maxWidth: 1000 }}>
            Try clothes online. Find your fit before you buy.
          </div>
          <div style={{ fontSize: 30, color: "#6B7280", maxWidth: 960, lineHeight: 1.35 }}>
            AI virtual try-on and personalized size guidance from one reusable fit profile.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: "#6B7280" }}>
          <span>{siteConfig.tagline}</span>
          <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    size,
  );
}
