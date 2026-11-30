import type { Metadata, Viewport } from "next";
import { AdminGuard } from "@/components/admin/admin-guard";

export const metadata: Metadata = {
  title: {
    default: "Admin · Pixelise",
    template: "%s · Pixelise Admin",
  },
  description:
    "Pixelise operations console: users, creators, products, generations, billing and content management.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f9eef4",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminGuard>{children}</AdminGuard>;
}
