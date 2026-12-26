import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Name and icon for people who save the site to their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name}: AI virtual try-on`,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
