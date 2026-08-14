import type { Metadata } from "next";
import Link from "next/link";
import { listPosts } from "@/lib/content-fs";
import { ArrowRight } from "@/components/icons";
import { Container, Tag } from "@/components/ui";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Notes on building LLM systems that run in production — evaluation, latency, fine-tuning, and the tradeoffs in between.",
  alternates: { canonical: "/writing" },
};

export default function WritingPage() {
  const posts = listPosts();

  return (
    <Container className="py-14 sm:py-16">
      <header>
        <p className="label">Writing</p>
        <h1 className="mt-4 max-w-2xl text-2xl font-semibold tracking-[-0.02em] text-fg sm:text-3xl">
          Notes on building this stuff
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fg-muted">
          Mostly things I got wrong first. Evaluation, latency budgets,
          fine-tuning economics — the parts that don&rsquo;t fit in a résumé
          bullet.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="mt-12 font-mono text-xs text-fg-subtle">
          Nothing published yet.
        </p>
      ) : (
        <ol className="mt-12 border-t border-rule">
          {posts.map((post, i) => (
            <li key={post.slug} className="border-b border-rule">
              <Link
                href={`/writing/${post.slug}`}
                className="group block px-1 py-6 transition-colors hover:bg-bg-subtle"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-2xs tabular-nums text-accent">
                    {String(posts.length - i).padStart(2, "0")}
                  </span>
                  <h2 className="flex-1 text-[0.9375rem] font-medium tracking-tight text-fg">
                    {post.frontmatter.title}
                    {post.frontmatter.draft ? (
                      <span className="ml-2 font-mono text-2xs uppercase text-accent">
                        draft
                      </span>
                    ) : null}
                  </h2>
                  <ArrowRight className="size-4 shrink-0 text-fg-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>

                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-fg-muted sm:pl-9">
                  {post.frontmatter.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 sm:pl-9">
                  <time
                    dateTime={post.frontmatter.date}
                    className="font-mono text-2xs tabular-nums text-fg-subtle"
                  >
                    {post.frontmatter.date}
                  </time>
                  <span className="font-mono text-2xs text-fg-subtle">
                    {post.readingMinutes} min
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {post.frontmatter.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}

      <a
        href="/writing/rss.xml"
        className="mt-6 inline-block font-mono text-2xs text-fg-subtle underline decoration-rule-strong underline-offset-4 transition-colors hover:text-fg"
      >
        RSS feed
      </a>
    </Container>
  );
}
