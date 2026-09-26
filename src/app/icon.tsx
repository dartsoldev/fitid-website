import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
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
          borderRadius: 16,
        }}
      >
        <svg width="44" height="44" viewBox="0 0 32 32">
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
