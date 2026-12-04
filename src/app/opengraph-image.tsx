import { ImageResponse } from "next/og";
import { DEMOS } from "@/lib/catalog";

export const alt = "Showbug live demos: report a bug out loud";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#0a0a0a",
        color: "#fafafa",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, color: "#a3a3a3" }}>
        demo.showbugai.com
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>
          Report a bug out loud.
        </div>
        <div style={{ fontSize: 40, color: "#d4d4d4" }}>
          See the ticket Showbug writes, with the evidence attached.
        </div>
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        {DEMOS.map((d) => (
          <div
            key={d.slug}
            style={{
              display: "flex",
              padding: "12px 22px",
              borderRadius: 999,
              border: "2px solid #404040",
              fontSize: 28,
            }}
          >
            {d.name}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
