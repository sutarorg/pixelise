import type { Metadata, Viewport } from "next";
import { StudioGuard } from "@/components/studio/studio-guard";

export const metadata: Metadata = {
  title: {
    default: "Studio",
    template: "%s | Pixelise Studio",
  },
  description:
    "Create AI-generated 15-second vertical ads from your product, your creator and your script.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#160a1d",
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudioGuard>{children}</StudioGuard>;
}
