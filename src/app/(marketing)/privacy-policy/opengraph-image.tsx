import { ogSize, renderOg } from "@/lib/og";

export const alt = "Privacy Policy | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Legal & Data Protection",
    title: "Pixelise Privacy Policy",
    footer: "How we collect, process, store and protect your data",
  });
}
