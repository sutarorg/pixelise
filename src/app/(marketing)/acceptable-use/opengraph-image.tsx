import { ogSize, renderOg } from "@/lib/og";

export const alt = "Acceptable Use Policy | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "AI Content Guidelines",
    title: "Pixelise Acceptable Use Policy",
    footer: "Permitted usage, prohibited activities and responsible AI rules",
  });
}
