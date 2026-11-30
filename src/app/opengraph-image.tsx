import { ogSize, renderOg } from "@/lib/og";

export const alt = "Pixelise — Make AI UGC videos that actually sell";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "AI UGC video ads for Indian brands",
    title: "Make AI UGC videos that actually sell.",
    footer: "15-sec · 720p · 9:16 · One-time packs from ₹499",
  });
}
