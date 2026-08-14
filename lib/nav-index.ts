import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { nav } from "./site";

/**
 * Everything the command palette can jump to or do.
 *
 * Built from the same content modules the pages render, so a new project or
 * post is searchable the moment it is added — there is no second list to
 * remember to update.
 */

export type NavAction = "copy-email" | "open-terminal" | "cycle-theme" | "print";

export type NavEntry = {
  id: string;
  title: string;
  subtitle?: string;
  group: "Pages" | "Work" | "Writing" | "Elsewhere" | "Actions";
  /** Extra terms to match on, beyond title and subtitle. */
  keywords: string[];
  href?: string;
  external?: boolean;
  action?: NavAction;
};

export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  date: string;
};

export function buildNavIndex(
  posts: PostSummary[],
  /** Omits the PDF entry when the file isn't in public/ — see lib/resume.ts. */
  options: { resumePdf?: boolean } = {},
): NavEntry[] {
  const entries: NavEntry[] = [
    {
      id: "page-home",
      title: "Home",
      group: "Pages",
      href: "/",
      keywords: ["index", "start", "about", "overview"],
    },
    ...nav.map((item) => ({
      id: `page-${item.label}`,
      title: item.label.charAt(0).toUpperCase() + item.label.slice(1),
      group: "Pages" as const,
      href: item.href,
      keywords: [item.label],
    })),
    {
      id: "page-contact",
      title: "Contact",
      subtitle: "Send a message",
      group: "Pages",
      href: "/#contact",
      keywords: ["email", "hire", "message", "reach out"],
    },
  ];

  for (const project of projects) {
    entries.push({
      id: `work-${project.slug}`,
      title: project.title,
      subtitle: `${project.org} · ${project.period}${
        project.caseStudy ? " · case study" : ""
      }`,
      group: "Work",
      href: project.caseStudy ? `/work/${project.slug}` : "/work",
      keywords: [project.org, ...project.stack, project.slug],
    });
  }

  for (const post of posts) {
    entries.push({
      id: `writing-${post.slug}`,
      title: post.title,
      subtitle: post.description,
      group: "Writing",
      href: `/writing/${post.slug}`,
      keywords: ["post", "article", "writing", post.slug],
    });
  }

  entries.push(
    {
      id: "link-github",
      title: "GitHub",
      subtitle: profile.links.github.replace("https://", ""),
      group: "Elsewhere",
      href: profile.links.github,
      external: true,
      keywords: ["code", "repos", "source"],
    },
    {
      id: "link-linkedin",
      title: "LinkedIn",
      subtitle: profile.links.linkedin.replace("https://", ""),
      group: "Elsewhere",
      href: profile.links.linkedin,
      external: true,
      keywords: ["profile", "network", "cv"],
    },
  );

  if (options.resumePdf) {
    entries.push({
      id: "link-resume-pdf",
      title: "Download résumé (PDF)",
      group: "Elsewhere",
      href: profile.links.resume,
      external: true,
      keywords: ["cv", "pdf", "download"],
    });
  }

  entries.push(
    {
      id: "action-copy-email",
      title: "Copy email address",
      subtitle: profile.email,
      group: "Actions",
      action: "copy-email",
      keywords: ["clipboard", "mail", "contact"],
    },
    {
      id: "action-terminal",
      title: "Open terminal",
      subtitle: "Or press ~ anywhere",
      group: "Actions",
      action: "open-terminal",
      keywords: ["shell", "console", "cli", "tilde"],
    },
    {
      id: "action-theme",
      title: "Cycle theme",
      subtitle: "System → Light → Dark",
      group: "Actions",
      action: "cycle-theme",
      keywords: ["dark mode", "light mode", "appearance", "colour", "color"],
    },
    {
      id: "action-print",
      title: "Print résumé page",
      group: "Actions",
      action: "print",
      keywords: ["pdf", "cv", "export"],
    },
  );

  return entries;
}
