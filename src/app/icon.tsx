import { ImageResponse } from "next/og";

// 192px: large enough for Organization.logo in structured data and PWA icons.
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

/** Favicon / app icon generated from the brand mark. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#243DFF",
          borderRadius: 44,
        }}
      >
        <svg width="132" height="132" viewBox="0 0 32 32">
          <path
            d="M10 9.5h12M10 9.5v13M10 16h8"
            stroke="#fff"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="22" cy="22.5" r="2" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
