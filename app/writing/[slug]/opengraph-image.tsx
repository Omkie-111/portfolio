import { listPosts, readPost } from "@/lib/content-fs";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return listPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = readPost(slug);

  return renderOgCard({
    kicker: post ? `Writing · ${post.frontmatter.date}` : "Writing",
    title: post?.frontmatter.title ?? "Writing",
    description: post?.frontmatter.description,
    chips: post?.frontmatter.tags ?? [],
  });
}
