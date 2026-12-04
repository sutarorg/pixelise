import { ogSize, renderOg } from "@/lib/og";

export const alt = "Blog | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Pixelise Blog",
    title: "AI UGC Advertising Guides & Honest Tool Comparisons",
    footer: "MakeUGC vs Pixelise · MorphAds · OpenArt",
  });
}
