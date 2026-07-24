/**
 * NaviLag — Per-course OG image
 *
 * Dynamic: reads the course code from the route so a shared course link
 * previews with that specific code. Falls back gracefully if the code
 * looks odd.
 */

import { ImageResponse } from "next/og";

// export const runtime = "edge";
export const alt = "NaviLag course past papers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image({ params }: { params: { code: string } }) {
  const code = (params.code ?? "").toUpperCase().slice(0, 12) || "Past papers";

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

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ color: "#a1a1aa", fontSize: "34px", fontWeight: 500 }}>
          Past papers for
        </div>
        <div
          style={{
            color: "#e4e4e7",
            fontSize: "130px",
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.04em",
          }}
        >
          {code}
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
        Free preview · navilag.vercel.app
      </div>
    </div>,
    { ...size },
  );
}
