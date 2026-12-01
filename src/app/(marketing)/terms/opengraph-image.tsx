import { ogSize, renderOg } from "@/lib/og";

export const alt = "Terms of Service | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Legal",
    title: "Pixelise Terms of Service",
    footer: "Accounts, credits, commercial rights & acceptable use",
  });
}
