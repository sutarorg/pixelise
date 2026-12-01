import { ogSize, renderOg } from "@/lib/og";

export const alt = "How It Works | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "How Pixelise Works",
    title: "From Product to Ready-to-Post AI Video Ad in 5 Steps",
    footer: "Product → Creator → Script → 720p Vertical Video",
  });
}
