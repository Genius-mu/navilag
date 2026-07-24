/**
 * NaviLag — Default OG image
 *
 * Rendered at the edge into a 1200×630 PNG that WhatsApp, X, iMessage,
 * etc. show when navilag.vercel.app is shared. Applies to the homepage
 * and any route without its own opengraph-image.
 */

import { ImageResponse } from "next/og";

// export const runtime = "edge";
export const alt = "NaviLag — find your way around UNILAG";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0a0a0c",
        padding: "80px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Logo mark */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "12px",
            background: "#3b9eff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#0a0a0c",
            fontSize: "34px",
            fontWeight: 700,
          }}
        >
          N
        </div>
        <span style={{ color: "#e4e4e7", fontSize: "32px", fontWeight: 600 }}>
          NaviLag
        </span>
      </div>

      {/* Headline */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            color: "#e4e4e7",
            fontSize: "76px",
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
          }}
        >
          Everything a UNILAG
          <br />
          student needs.
        </div>
        <div style={{ color: "#a1a1aa", fontSize: "30px" }}>
          Campus map · Past papers · Timetable
        </div>
      </div>

      {/* Footer bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          color: "#71717a",
          fontSize: "24px",
        }}
      >
        <div
          style={{
            width: "10px",
            height: "10px",
            borderRadius: "999px",
            background: "#3b9eff",
          }}
        />
        navilag.vercel.app
      </div>
    </div>,
    { ...size },
  );
}
