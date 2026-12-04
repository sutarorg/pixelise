import { ogSize, renderOg } from "@/lib/og";

export const alt = "About Us | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "About Pixelise",
    title: "AI-Powered UGC Advertising Built for Indian Brands",
    footer: "50 Fictional AI Creators · 15-sec 720p · One-time INR Packs",
  });
}
