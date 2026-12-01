import { ogSize, renderOg } from "@/lib/og";

export const alt = "AI Disclosure | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Responsible AI",
    title: "Pixelise AI Disclosure & Synthetic Media Guide",
    footer: "Transparent labelling for AI-generated ads",
  });
}
