import { ogSize, renderOg } from "@/lib/og";
import { blogPosts, getPost } from "@/content/blog";

export const alt = "Pixelise blog comparison";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  return renderOg({
    eyebrow: "Comparison · Updated 30 Nov 2026",
    title: post ? post.shortTitle : "Pixelise Blog",
    footer: post ? `Balanced, cited · ${post.readingMinutes} min read` : "Pixelise",
  });
}
