import { ImageResponse } from "next/og";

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
        background: "#161614",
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
            background: "#f2ff49",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#161614",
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
        <div
          style={{
            display: "flex",
            color: "#a1a1aa",
            fontSize: "34px",
            fontWeight: 500,
          }}
        >
          Past papers for
        </div>
        <div
          style={{
            display: "flex",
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
            background: "#f2ff49",
          }}
        />
        Free preview · navilag.vercel.app
      </div>
    </div>,
    { ...size },
  );
}
