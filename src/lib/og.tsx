// Shared renderer for the social share images (WhatsApp, Facebook, X, LinkedIn previews).
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { site } from "./site";

export const ogSize = { width: 1200, height: 630 };

const poppinsBold = await readFile(join(process.cwd(), "assets/Poppins-Bold.ttf"));
const logoSrc = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/logo.png"))).toString("base64")}`;
// Arabic-capable font (OFL) for the Arabic share images.
const tajawalBold = await readFile(join(process.cwd(), "assets/Tajawal-Bold.ttf"));

/**
 * The image renderer places words left to right, which reverses Arabic sentences.
 * For Arabic we hand it the words in reverse order, so they read correctly from the right.
 * (Letters inside each word still join properly.) Keep Arabic OG lines short enough for one line.
 */
function Words({ text, rtl }: { text: string; rtl: boolean }) {
  return <>{rtl ? text.split(/\s+/).reverse().join(" ") : text}</>;
}

export function renderOgImage(
  lang: Locale,
  { eyebrow, title, accent, subtitle }: { eyebrow: string; title: string; accent: string; subtitle: string },
) {
  const t = dictionaries[lang];
  const rtl = lang === "ar";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #fbf8f1 0%, #ecf8f1 55%, #fbf0d4 100%)",
          fontFamily: rtl ? "Tajawal" : "Poppins",
          color: "#10231a",
          padding: "64px 72px",
        }}
      >
        {/* Decorative geometric star */}
        <svg width="560" height="560" viewBox="-320 -320 640 640" style={{ position: "absolute", right: -140, top: -120, opacity: 0.12 }}>
          <g fill="none" stroke="#0f7047" strokeWidth="6">
            <rect x="-210" y="-210" width="420" height="420" />
            <rect x="-210" y="-210" width="420" height="420" transform="rotate(45)" />
            <circle r="297" />
            <rect x="-120" y="-120" width="240" height="240" />
            <rect x="-120" y="-120" width="240" height="240" transform="rotate(45)" />
          </g>
        </svg>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: rtl ? "flex-end" : "flex-start", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- share images are drawn by next/og, not the browser */}
            <img src={logoSrc} width={76} height={76} alt="" />
            <div style={{ display: "flex", fontSize: 34, color: "#08452d" }}>
              <Words text={t.name} rtl={rtl} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start" }}>
            <div style={{ display: "flex", fontSize: 26, color: "#0f7047", letterSpacing: rtl ? 0 : 4, textTransform: "uppercase" }}>
              <Words text={eyebrow} rtl={rtl} />
            </div>
            <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", flexWrap: "wrap", fontSize: rtl ? 80 : 86, lineHeight: rtl ? 1.35 : 1.02, letterSpacing: rtl ? 0 : -3, marginTop: 14, maxWidth: 900 }}>
              <span>
                <Words text={title} rtl={rtl} />
                &nbsp;
              </span>
              <span style={{ color: "#0f7047", borderBottom: "10px solid #e7b746", paddingBottom: 2 }}>{accent}</span>
            </div>
            <div style={{ display: "flex", fontSize: 30, color: "#5b6b62", marginTop: 26 }}>
              <Words text={subtitle} rtl={rtl} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", gap: 14, fontSize: 24, color: "#08452d" }}>
            <div style={{ display: "flex", background: "#0f7047", color: "#fff", padding: "10px 24px", borderRadius: 999 }}>
              <Words text={t.meta.ogCta} rtl={rtl} />
            </div>
            <div style={{ display: "flex" }}>{site.url.replace(/^https?:\/\//, "")}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Poppins", data: poppinsBold, style: "normal", weight: 700 },
        { name: "Tajawal", data: tajawalBold, style: "normal", weight: 700 },
      ],
    },
  );
}
