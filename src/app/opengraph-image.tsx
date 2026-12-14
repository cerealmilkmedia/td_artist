import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "FX and technical artist portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0a0a0a", color: "#fafafa" }}>
        <div style={{ fontSize: 30, color: "#a3a3a3", marginBottom: 24 }}>{profile.name}</div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1 }}>{profile.headline}</div>
      </div>
    ),
    size,
  );
}
