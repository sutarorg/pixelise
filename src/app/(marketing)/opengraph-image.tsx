import { ogSize, renderOg } from "@/lib/og";

export const alt = "Make UGC Video Ads With AI | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "AI UGC video generator for Indian brands",
    title: "Make UGC Video Ads With AI",
    footer: "50 Indian AI creators · 15-sec 720p · One-time packs from ₹499",
  });
}
