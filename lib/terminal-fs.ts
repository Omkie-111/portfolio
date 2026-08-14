import { profile, metric } from "@/content/profile";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { DEPTH_LABEL } from "@/content/schema";
import type { PostSummary } from "./nav-index";

/**
 * The terminal's virtual filesystem.
 *
 * Built on the server from the same content modules the pages render, then
 * handed to the client as a plain serializable tree. Two reasons: the client
 * bundle stays free of zod and the content modules, and there is exactly one
 * definition of what the terminal knows — it cannot fall out of step with the
 * rest of the site.
 */

export type TermNode =
  | { kind: "dir"; name: string; children: TermNode[] }
  | { kind: "file"; name: string; lines: string[]; href?: string };

export type TerminalMeta = {
  name: string;
  user: string;
  host: string;
  role: string;
  location: string;
  email: string;
  links: { github: string; linkedin: string; resume: string };
  /** False when public/<resume>.pdf is absent — see lib/resume.ts. */
  resumePdf: boolean;
  /** Rendered by `neofetch`. */
  facts: string[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function file(name: string, lines: string[], href?: string): TermNode {
  return { kind: "file", name, lines, href };
}

function dir(name: string, children: TermNode[]): TermNode {
  return { kind: "dir", name, children };
}

export function buildTerminalMeta(resumePdf: boolean): TerminalMeta {
  return {
    name: profile.name,
    user: "om",
    host: "pachauli",
    role: profile.role,
    location: profile.location,
    email: profile.email,
    links: {
      github: profile.links.github,
      linkedin: profile.links.linkedin,
      resume: profile.links.resume,
    },
    resumePdf,
    facts: [
      `role     ${profile.role}`,
      `now      ${profile.now.company}, since ${profile.now.since}`,
      `where    ${profile.location}`,
      `stack    Python · TypeScript · PyTorch · FastAPI`,
      `focus    agent orchestration · evaluation · inference`,
      `shipped  ${metric("calls-per-month").value} ${metric("calls-per-month").unit}`,
      `latency  ${metric("pipeline-latency").value} ${metric("pipeline-latency").unit}`,
      `clients  ${metric("enterprise-clients").value} ${metric("enterprise-clients").unit}`,
      `edu      B.Tech CSE, ${profile.education.period}`,
    ],
  };
}

export function buildTerminalFs(
  posts: PostSummary[],
  options: { resumePdf?: boolean } = {},
): TermNode {
  const experienceFiles = experience.map((role) =>
    file(`${slugify(role.company)}.txt`, [
      `${role.title} — ${role.company}`,
      `${role.period}  ·  ${role.location}`,
      "",
      ...role.bullets.flatMap((b) => [`- ${b}`, ""]),
      `stack: ${role.stack.join(", ")}`,
    ]),
  );

  const projectFiles = projects.map((project) => {
    const metricLines = project.metricIds.map((id) => {
      const m = metric(id);
      return `  ${m.value.padEnd(10)} ${m.unit} — ${m.label}`;
    });

    return file(
      `${project.slug}.txt`,
      [
        project.title,
        `${project.org}  ·  ${project.period}`,
        "",
        project.blurb,
        "",
        `stack: ${project.stack.join(", ")}`,
        ...(metricLines.length > 0 ? ["", "results:", ...metricLines] : []),
        ...(project.closedSource
          ? ["", "note: proprietary — source not public."]
          : []),
        ...(project.caseStudy
          ? ["", `case study: open /work/${project.slug}`]
          : []),
      ],
      project.caseStudy ? `/work/${project.slug}` : undefined,
    );
  });

  const writingFiles = posts.map((post) =>
    file(
      `${post.slug}.txt`,
      [post.title, post.date, "", post.description, "", `read: /writing/${post.slug}`],
      `/writing/${post.slug}`,
    ),
  );

  const skillLines = profile.capabilities.flatMap((group) => [
    `${group.index}  ${group.title.toUpperCase()}`,
    ...group.items.map(
      (item) => `    ${item.name}  —  ${DEPTH_LABEL[item.depth].toLowerCase()}`,
    ),
    "",
  ]);

  return dir("/", [
    file("about.txt", [
      profile.name,
      profile.role,
      "",
      profile.summary,
      "",
      `${profile.education.degree}`,
      `${profile.education.institution}, ${profile.education.period}`,
    ]),
    file("now.txt", [
      `At ${profile.now.company} since ${profile.now.since}.`,
      "",
      ...profile.now.lines.map((l) => `- ${l}`),
    ]),
    file("skills.txt", skillLines),
    file(
      "contact.txt",
      [
        `email     ${profile.email}`,
        `location  ${profile.location}`,
        `github    ${profile.links.github}`,
        `linkedin  ${profile.links.linkedin}`,
        "",
        "Type `contact` to open the form, or `open email`.",
      ],
      "/#contact",
    ),
    file(
      "resume.txt",
      [
        "Full résumé: /resume  (print-friendly)",
        ...(options.resumePdf
          ? [`PDF:         ${profile.links.resume}`]
          : ["PDF:         not published — use /resume and print to PDF"]),
        "",
        "Type `resume` to open it.",
      ],
      "/resume",
    ),
    dir("experience", experienceFiles),
    dir("projects", projectFiles),
    dir(
      "writing",
      writingFiles.length > 0
        ? writingFiles
        : [file("README.txt", ["No posts published yet."])],
    ),
  ]);
}
