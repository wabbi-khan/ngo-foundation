import { ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `Donate to ${site.name}: Sadaqah and Zakat for Pakistan`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Give Sadaqah & Zakat",
    title: "Your help turns into",
    accent: "smiles.",
    subtitle: "Bank transfer or JazzCash · once or monthly",
  });
}
