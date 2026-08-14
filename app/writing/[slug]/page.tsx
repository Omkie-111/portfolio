import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listPosts, readPost } from "@/lib/content-fs";
import { Mdx } from "@/components/mdx";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { Container, Tag } from "@/components/ui";

export function generateStaticParams() {
  return listPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  props: PageProps<"/writing/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = readPost(slug);
  if (!post) return {};

  return {
    title: post.frontmatter.title,
    description: post.frontmatter.description,
    alternates: { canonical: `/writing/${slug}` },
    openGraph: {
      type: "article",
      title: post.frontmatter.title,
      description: post.frontmatter.description,
      url: `/writing/${slug}`,
      publishedTime: post.frontmatter.date,
    },
  };
}

export default async function PostPage(props: PageProps<"/writing/[slug]">) {
  const { slug } = await props.params;

  const post = readPost(slug);
  if (!post) notFound();

  // Drafts are previewable in dev but must not be reachable in production.
  if (post.frontmatter.draft && process.env.NODE_ENV === "production") {
    notFound();
  }

  const posts = listPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  const next = posts[index + 1];

  return (
    <Container className="py-12 sm:py-14">
      <Link
        href="/writing"
        className="group inline-flex items-center gap-2 font-mono text-2xs text-fg-subtle transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
        All writing
      </Link>

      <article className="mt-8">
        <header className="border-b border-rule pb-7">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <time
              dateTime={post.frontmatter.date}
              className="font-mono text-2xs tabular-nums text-fg-subtle"
            >
              {post.frontmatter.date}
            </time>
            <span className="font-mono text-2xs text-fg-subtle">
              {post.readingMinutes} min read
            </span>
            {post.frontmatter.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>

          <h1 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[2rem]">
            {post.frontmatter.title}
          </h1>

          <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-fg-muted">
            {post.frontmatter.description}
          </p>
        </header>

        <div className="prose-eng mt-9">
          <Mdx source={post.body} />
        </div>

        {next ? (
          <footer className="mt-14 border-t border-rule pt-6">
            <Link
              href={`/writing/${next.slug}`}
              className="group flex items-center justify-between gap-4 rounded-sm border border-rule p-4 transition-colors hover:bg-bg-subtle"
            >
              <span className="min-w-0">
                <span className="label">Next</span>
                <span className="mt-1.5 block truncate text-sm font-medium text-fg">
                  {next.frontmatter.title}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-fg-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
            </Link>
          </footer>
        ) : null}
      </article>
    </Container>
  );
}
