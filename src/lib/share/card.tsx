import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { siteConfig } from "@/config/site";
import type { ShareCard } from "@/constants/share-cards";

export const SHARE_SIZE = { width: 1200, height: 630 };
const PANEL = 520;

const fonts = Promise.all(
  ([["Medium", 500], ["Bold", 700]] as const).map(async ([name, weight]) => ({
    name: "Inter",
    weight,
    style: "normal" as const,
    data: await readFile(path.join(process.cwd(), "src/assets/fonts", `Inter-${name}.ttf`)),
  })),
);

/** A picture from /public as a PNG data address, cut to the size it is drawn at. */
async function picture(src: string, width: number, height: number, fit: "cover" | "contain"): Promise<string> {
  const file = await readFile(path.join(process.cwd(), "public", src));
  const png = await sharp(file, { density: 144 }).resize(width, height, { fit, position: "top", background: "#F3F5FF" }).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Draw a share picture. JPEG, because WhatsApp ignores SVG and skips very large files. */
export async function renderShareCard({ headline, label, art }: ShareCard): Promise<Buffer> {
  const pair = art.length === 2;
  const pictures = await Promise.all(
    pair ? art.map((src) => picture(src, 224, 336, "cover")) : [picture(art[0], PANEL, Math.round((PANEL * 9) / 16), "contain")],
  );
  const fontSize = headline.length > 62 ? 44 : headline.length > 44 ? 52 : 60;

  const response = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", color: "#111827", fontFamily: "Inter", fontWeight: 500 }}>
        <div style={{ width: SHARE_SIZE.width - PANEL, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 44px 52px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="58" height="58" viewBox="6 6 68 68">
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
            <div style={{ display: "flex", fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>
              <span>Try</span>
              <span style={{ color: "#243DFF" }}>on</span>
              <span>click</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22 }}>
            <div style={{ display: "flex", fontSize: 24, color: "#243DFF", background: "#F3F5FF", borderRadius: 999, padding: "8px 20px" }}>{label}</div>
            <div style={{ display: "flex", fontSize, fontWeight: 700, letterSpacing: -1.8, lineHeight: 1.12 }}>{headline}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#4B5563" }}>{siteConfig.url.replace(/^https?:\/\/(www\.)?/, "")}</div>
        </div>
        <div style={{ width: PANEL, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, background: "#F3F5FF" }}>
          {pictures.map((src, i) =>
            pair ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a web page
              <img key={i} src={src} width={224} height={336} style={{ borderRadius: 22, marginTop: i ? 56 : -56, border: "5px solid #ffffff" }} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a web page
              <img key={i} src={src} width={PANEL} height={Math.round((PANEL * 9) / 16)} />
            ),
          )}
        </div>
      </div>
    ),
    { ...SHARE_SIZE, fonts: await fonts },
  );
  return sharp(Buffer.from(await response.arrayBuffer())).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
