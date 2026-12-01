import { ogSize, renderOg } from "@/lib/og";

export const alt = "FAQ | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Help & FAQ",
    title: "Frequently Asked Questions About Pixelise",
    footer: "AI Creators · Video Quality · Credits · Refunds",
  });
}
