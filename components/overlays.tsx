import { profile } from "@/content/profile";
import { listPosts } from "@/lib/content-fs";
import { buildNavIndex } from "@/lib/nav-index";
import { buildTerminalFs, buildTerminalMeta } from "@/lib/terminal-fs";
import { resumePdfExists } from "@/lib/resume";
import { CommandPalette } from "./command-palette";
import { Terminal } from "./terminal";

/**
 * Server component that assembles the data for both overlays and hands it to
 * the client as plain serializable props. Mounted once in the root layout, so
 * ⌘K and ~ work on every page.
 */
export function Overlays() {
  const posts = listPosts().map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    description: post.frontmatter.description,
    date: post.frontmatter.date,
  }));

  return (
    <>
      <CommandPalette
        entries={buildNavIndex(posts, { resumePdf: resumePdfExists })}
        email={profile.email}
      />
      <Terminal
        root={buildTerminalFs(posts, { resumePdf: resumePdfExists })}
        meta={buildTerminalMeta(resumePdfExists)}
      />
    </>
  );
}
