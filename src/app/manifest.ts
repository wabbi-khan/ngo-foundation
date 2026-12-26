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
    background_color: "#fbf8f1",
    theme_color: "#0f7047",
    lang: "en",
    categories: ["charity", "nonprofit"],
    icons: [
      { src: "/logo.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
