import { ogSize, renderOg } from "@/lib/og";
import { allCreators, publishedCreators } from "@/content/creators";

export const alt = "Pixelise AI creator profile";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return publishedCreators.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const creator = allCreators.find((c) => c.slug === slug);
  return renderOg({
    eyebrow: creator ? `${creator.category} · Fictional AI Creator` : "Pixelise AI Creator",
    title: creator ? `Meet ${creator.displayName} on Pixelise` : "Indian AI Creator Profile",
    footer: creator ? `${creator.personality} · ${creator.id}` : "Pixelise AI UGC Studio",
  });
}
