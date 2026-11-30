import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Image d'aperçu (WhatsApp, Facebook…) : fond sombre, titre en grand, détails en doré. */
export function ogImage({ kicker, title, detail, accent = "#c9a227" }: { kicker: string; title: string; detail: string; accent?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(ellipse at top, ${accent} 0%, #2a2418 60%, #141310 100%)`,
          color: "white",
          fontFamily: "Georgia, serif",
          textAlign: "center",
          padding: 60,
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 10, textTransform: "uppercase", color: "#f3e7c0" }}>{kicker}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 28 }}>
          <div style={{ width: 90, height: 2, background: accent }} />
          <div style={{ width: 14, height: 14, background: accent, transform: "rotate(45deg)" }} />
          <div style={{ width: 90, height: 2, background: accent }} />
        </div>
        <div style={{ fontSize: 96, marginTop: 30, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
        <div style={{ fontSize: 36, marginTop: 30, fontStyle: "italic", color: "rgba(255,255,255,0.85)" }}>{detail}</div>
        <div style={{ position: "absolute", bottom: 36, fontSize: 24, color: accent }}>Golden Flow</div>
      </div>
    ),
    OG_SIZE,
  );
}
