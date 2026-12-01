import { ogSize, renderOg } from "@/lib/og";

export const alt = "Refund Policy | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Legal & Billing",
    title: "Pixelise Refund Policy",
    footer: "How credits, failed generations & refunds work",
  });
}
