/**
 * NaviLag — Past papers OG image
 *
 * Shown when /pyq or its sub-pages are shared. Covers the whole /pyq
 * tree unless a deeper route overrides it.
 */

import { ImageResponse } from "next/og";

// export const runtime = "edge";
export const alt = "NaviLag Past Papers — free UNILAG past questions";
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
          NaviLag · Past Papers
        </span>
      </div>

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
          Free past papers.
          <br />
          Every 100L course.
        </div>
        <div style={{ color: "#a1a1aa", fontSize: "30px" }}>
          Preview and download. No stress.
        </div>
      </div>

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
        navilag.vercel.app/pyq
      </div>
    </div>,
    { ...size },
  );
}
