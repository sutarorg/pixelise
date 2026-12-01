import { ogSize, renderOg } from "@/lib/og";

export const alt = "Contact | Pixelise";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    eyebrow: "Contact Pixelise",
    title: "Business Enquiries, Partnerships & Customer Support",
    footer: "Replies within two working days · Pixelise",
  });
}
