import type { MetadataRoute } from "next";
import { dictionaries } from "@/i18n/dictionaries";

const t = dictionaries.en;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: t.name,
    short_name: "Hafsa",
    description: t.meta.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f5f9fc",
    theme_color: "#0d5591",
    lang: "en",
    categories: ["charity", "nonprofit"],
    icons: [
      { src: "/logo.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
