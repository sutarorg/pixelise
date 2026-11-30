import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Shared Open Graph card renderer (no external fonts or images, so it works at build time offline). */
export function renderOg({ eyebrow, title, footer }: { eyebrow: string; title: string; footer: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #160A1D 0%, #220D28 55%, #6d1550 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 16,
              background: "linear-gradient(135deg, #FF25A4, #B02A78)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: "22px solid #FFFFFF", marginLeft: 6 }} />
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -1 }}>Pixelise</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#FF25A4", fontWeight: 700 }}>{eyebrow}</div>
          <div style={{ fontSize: title.length > 60 ? 54 : 66, lineHeight: 1.08, fontWeight: 700, letterSpacing: -2, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#D6BFD0" }}>
          <div>{footer}</div>
          <div>All creators are fictional and AI-generated</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
