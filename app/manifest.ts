import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KnitAlong",
    short_name: "KnitAlong",
    description: "Das digitale Strickwohnzimmer für gemeinsame Live-Sessions.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f1e9",
    theme_color: "#26322f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
