import type { NextConfig } from "next";
import { readTrackingIds } from "./src/lib/tracking/config";

const isProd = process.env.NODE_ENV === "production";
const mediaHost = process.env.NEXT_PUBLIC_MEDIA_HOST?.trim();

/**
 * Content-Security-Policy (production only; dev needs eval for Turbopack).
 *
 * Why 'unsafe-inline' for scripts: the marketing pages are fully static, so a
 * per-request nonce is not possible, and Next.js hydration relies on inline
 * bootstrap scripts. This still blocks external script origins, plugins,
 * framing and form hijacking. If the site later becomes fully dynamic, switch
 * to a nonce-based CSP via proxy.ts. External origins required today: none
 * (fonts are self-hosted by next/font). Media host is allowed for images
 * when NEXT_PUBLIC_MEDIA_HOST is set (S3/R2 storage).
 */
/**
 * Visitor tracking hosts, allowed only when a tracking ID is set (the scripts still load
 * only after the visitor accepts the cookie banner). See src/lib/tracking/config.ts.
 */
const tracking = readTrackingIds();
const trackingScripts = [
  ...(tracking.ga || tracking.gtm ? ["https://www.googletagmanager.com"] : []),
  ...(tracking.pixel ? ["https://connect.facebook.net"] : []),
];
const trackingConnect = [
  ...(tracking.ga || tracking.gtm ? ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com"] : []),
  ...(tracking.pixel ? ["https://www.facebook.com", "https://connect.facebook.net"] : []),
];
const trackingImages = [
  ...(tracking.ga || tracking.gtm ? ["https://*.google-analytics.com", "https://www.googletagmanager.com"] : []),
  ...(tracking.pixel ? ["https://www.facebook.com"] : []),
];
const extra = (list: string[]) => (list.length ? ` ${list.join(" ")}` : "");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${extra(trackingScripts)}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${mediaHost ? ` https://${mediaHost}` : ""}${extra(trackingImages)}`,
  "font-src 'self' data:",
  `connect-src 'self'${extra(trackingConnect)}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  ...(isProd
    ? [
        { key: "Content-Security-Policy", value: csp },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      ]
    : []),
];

/**
 * The store widget (/embed) is the one page meant to be shown inside other
 * websites, so it may be framed anywhere and may display the store's own
 * product image. Everything else keeps the strict rules above.
 */
const embedCsp = csp.replace("frame-ancestors 'none'", "frame-ancestors *").replace("img-src 'self' data: blob:", "img-src 'self' data: blob: https:");
const embedHeaders = [
  ...securityHeaders.filter((header) => header.key !== "X-Frame-Options" && header.key !== "Content-Security-Policy"),
  ...(isProd ? [{ key: "Content-Security-Policy", value: embedCsp }] : []),
];

/**
 * The face tools track a face inside the visitor's browser, so the photo is never uploaded.
 * Only their pages may load the tracker: its engine from jsDelivr (version pinned in
 * components/tools/FaceShapeDetector.tsx) and its model from Google's public file server.
 * 'wasm-unsafe-eval' lets the browser run that engine; it does not allow eval of text.
 */
const FACE_TOOL_PATHS = ["tools/face-shape-detector", "tools/glasses-try-on"];
const faceCsp = csp
  .replace("script-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net")
  .replace("connect-src 'self'", "connect-src 'self' https://cdn.jsdelivr.net https://storage.googleapis.com");
const faceHeaders = securityHeaders.map((header) => (header.key === "Content-Security-Policy" ? { ...header, value: faceCsp } : header));

const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Native / Node-only packages stay out of the bundler.
  serverExternalPackages: ["mongodb", "mongodb-memory-server", "sharp"],
  // Local data (embedded MongoDB, uploads) must never be traced into the server bundle.
  outputFileTracingExcludes: { "*": [".data/**", "node_modules/mongodb-memory-server/**", "node_modules/.cache/**"] },
  // The share pictures (/og) read these files while drawing.
  outputFileTracingIncludes: { "/og/**": ["./src/assets/fonts/*.ttf", "./public/images/blog/*.svg", "./public/hero/*.webp"] },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [320, 360, 390, 430, 640, 768, 820, 1024, 1280, 1440, 1920],
    remotePatterns: mediaHost ? [{ protocol: "https", hostname: mediaHost }] : [],
  },
  async headers() {
    return [
      // /embed and /shopify (the page inside the Shopify admin) set their own framing rules.
      { source: `/((?!embed$|shopify$|${FACE_TOOL_PATHS.map((path) => `${path}$`).join("|")}).*)`, headers: securityHeaders },
      ...FACE_TOOL_PATHS.map((path) => ({ source: `/${path}`, headers: faceHeaders })),
      { source: "/embed", headers: [...embedHeaders, ...noIndex] },
      { source: "/admin/:path*", headers: noIndex },
      { source: "/api/:path*", headers: noIndex },
      { source: "/uploads/:path*", headers: noIndex },
    ];
  },
};

export default nextConfig;
