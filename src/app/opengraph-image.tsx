import { ImageResponse } from "next/og";
import { product } from "@/config/product";
import { brand } from "@/config/site";

export const alt = `${product.name} by ${brand.publisher}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0c0e0b", color: "#f4f5ee", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontFamily: "sans-serif" }}>
          <div style={{ background: "#c9e64a", color: "#0c0e0b", padding: "6px 10px", fontWeight: 700 }}>AI</div>
          <div style={{ display: "flex" }}>Automation<span style={{ color: "#c9e64a" }}>Blueprint</span></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 80, height: 6, background: "#c9e64a", marginBottom: 28 }} />
          <div style={{ fontSize: 76, lineHeight: 1.02, maxWidth: 950 }}>{product.name}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#a9aea0", marginTop: 24, fontFamily: "sans-serif" }}>{`Practical AI implementation toolkit · ${brand.publisher}`}</div>
        </div>
      </div>
    ),
    size,
  );
}
