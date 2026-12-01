import { ogSize, renderOg } from "@/lib/og";

export const alt = "Creators | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "AI Creators Directory",
    title: "50 Realistic Indian AI Creators Across 10 Categories",
    footer: "Beauty · Fashion · Tech · Fitness · Food · Lifestyle",
  });
}
