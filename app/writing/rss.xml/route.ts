import { profile } from "@/content/profile";
import { listPosts } from "@/lib/content-fs";
import { siteMeta, siteUrl } from "@/lib/site";

/** Escape the five XML entities. Titles and descriptions are author-written,
 *  but an unescaped ampersand would still break the feed. */
function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const dynamic = "force-static";

export function GET() {
  const posts = listPosts();

  const items = posts
    .map((post) => {
      const url = `${siteUrl}/writing/${post.slug}`;
      return `    <item>
      <title>${xml(post.frontmatter.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${xml(post.frontmatter.description)}</description>
      <pubDate>${new Date(`${post.frontmatter.date}T00:00:00Z`).toUTCString()}</pubDate>
${post.frontmatter.tags.map((tag) => `      <category>${xml(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${profile.name} — Writing`)}</title>
    <link>${siteUrl}/writing</link>
    <description>${xml(siteMeta.description)}</description>
    <language>en</language>
    <atom:link href="${siteUrl}/writing/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
