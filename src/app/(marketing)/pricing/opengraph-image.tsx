import { ogSize, renderOg } from "@/lib/og";

export const alt = "Pricing | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Pixelise Pricing",
    title: "One-Time AI UGC Video Ad Packs in INR",
    footer: "From ₹499 · No Monthly Subscriptions · Pay Once",
  });
}
