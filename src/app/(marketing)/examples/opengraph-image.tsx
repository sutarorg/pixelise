import { ogSize, renderOg } from "@/lib/og";

export const alt = "Examples | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "AI UGC Video Examples",
    title: "Shot by No One. Ready for Vertical Feeds.",
    footer: "Beauty · Fashion · Footwear · Beverages",
  });
}
