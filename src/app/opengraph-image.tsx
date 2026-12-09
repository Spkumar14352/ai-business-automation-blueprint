import { ImageResponse } from "next/og";
import { product } from "@/config/product";
import { brand } from "@/config/site";

export const alt = `${product.name} by ${brand.publisher}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#151412", color: "#f5f5f4", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontFamily: "sans-serif" }}>
          <div style={{ background: "#ff800e", color: "#151412", padding: "6px 10px", fontWeight: 700 }}>AI</div>
          <div style={{ display: "flex" }}>Automation<span style={{ color: "#ff800e" }}>Blueprint</span></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 80, height: 6, background: "#ff800e", marginBottom: 28 }} />
          <div style={{ fontSize: 76, lineHeight: 1.02, maxWidth: 950 }}>{product.name}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#a8a29e", marginTop: 24, fontFamily: "sans-serif" }}>{`Practical AI implementation toolkit · ${brand.publisher}`}</div>
        </div>
      </div>
    ),
    size,
  );
}
