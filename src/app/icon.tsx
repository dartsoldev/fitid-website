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
        <svg width="156" height="156" viewBox="6 6 68 68">
          <path
            d="M10 24v-8a6 6 0 0 1 6-6h8M56 10h8a6 6 0 0 1 6 6v8M70 56v8a6 6 0 0 1-6 6h-8M24 70h-8a6 6 0 0 1-6-6v-8"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M31 22l-13 8 5 10 6-3v22h22V37l6 3 5-10-13-8c-2 6-16 6-18 0z" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
