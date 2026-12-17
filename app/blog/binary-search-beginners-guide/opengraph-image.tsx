import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Binary search for beginners: 20 steps, not a million";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Cover card in the site palette. Satori: flexbox + inline styles only; multi-child elements need display:flex.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#14131A",
          padding: 72,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -140,
            top: -170,
            width: 560,
            height: 560,
            borderRadius: 280,
            display: "flex",
            background: "linear-gradient(150deg, #FFC24D, #FF8F6B 40%, #7A5CFF 75%, #2B3AF0)",
            opacity: 0.9,
          }}
        />
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "10px 22px",
            borderRadius: 999,
            background: "#FFB43A",
            color: "#16150F",
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          DSA guide
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            color: "#F3F0EA",
            fontSize: 84,
            fontWeight: 700,
            lineHeight: 1.05,
            maxWidth: 940,
          }}
        >
          <span>Binary search</span>
          <span>for beginners:</span>
          <span style={{ color: "#FFB43A", fontSize: 64 }}>20 steps, not a million</span>
        </div>
        <div style={{ display: "flex", color: "#CFCBC2", fontSize: 34, fontWeight: 700 }}>MockQube</div>
      </div>
    ),
    { ...size },
  );
}
