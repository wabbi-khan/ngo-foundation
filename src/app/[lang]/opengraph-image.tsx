import { ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: building water wells, mosques and schools across Pakistan`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Charity across Pakistan",
    title: "Building hope across",
    accent: "Pakistan.",
    subtitle: "Water wells · Mosques · Schools · Medical camps",
  });
}
