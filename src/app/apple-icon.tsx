import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #1d8a58, #08452d)" }}>
        <svg width="150" height="150" viewBox="5 5 30 30">
          <path d="M27.5 27.8A10 10 0 1 1 20.6 10a8 8 0 1 0 6.9 17.8Z" fill="#fbf8f1" />
          <path d="M24.5 13.5c1.8 2.4 2.8 4.1 2.8 5.5a2.8 2.8 0 0 1-5.6 0c0-1.4 1-3.1 2.8-5.5Z" fill="#e7b746" />
        </svg>
      </div>
    ),
    size,
  );
}
