import "server-only";

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  caseStudyFrontmatterSchema,
  postFrontmatterSchema,
  type CaseStudyFrontmatter,
  type PostFrontmatter,
} from "@/content/schema";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const CASE_STUDY_DIR = path.join(CONTENT_ROOT, "case-studies");
const WRITING_DIR = path.join(CONTENT_ROOT, "writing");

function listMdx(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

/** Words per minute used for the reading estimate. */
const WPM = 210;

function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WPM));
}

// --- Case studies ----------------------------------------------------------

export type CaseStudy = {
  frontmatter: CaseStudyFrontmatter;
  body: string;
};

export function listCaseStudySlugs(): string[] {
  return listMdx(CASE_STUDY_DIR);
}

export function readCaseStudy(slug: string): CaseStudy | null {
  const file = path.join(CASE_STUDY_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;

  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const parsed = caseStudyFrontmatterSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error(
      `Invalid frontmatter in content/case-studies/${slug}.mdx:\n${JSON.stringify(
        parsed.error.flatten().fieldErrors,
        null,
        2,
      )}`,
    );
  }

  return { frontmatter: parsed.data, body: content };
}

// --- Writing ---------------------------------------------------------------

export type Post = {
  slug: string;
  frontmatter: PostFrontmatter;
  body: string;
  readingMinutes: number;
};

export function readPost(slug: string): Post | null {
  const file = path.join(WRITING_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;

  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const parsed = postFrontmatterSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error(
      `Invalid frontmatter in content/writing/${slug}.mdx:\n${JSON.stringify(
        parsed.error.flatten().fieldErrors,
        null,
        2,
      )}`,
    );
  }

  return {
    slug,
    frontmatter: parsed.data,
    body: content,
    readingMinutes: readingMinutes(content),
  };
}

/**
 * All posts, newest first. Drafts are visible in development so they can be
 * previewed, and excluded from production builds.
 */
export function listPosts(): Post[] {
  const posts = listMdx(WRITING_DIR)
    .map((slug) => readPost(slug))
    .filter((p): p is Post => p !== null);

  const visible =
    process.env.NODE_ENV === "production"
      ? posts.filter((p) => !p.frontmatter.draft)
      : posts;

  return visible.sort((a, b) =>
    b.frontmatter.date.localeCompare(a.frontmatter.date),
  );
}
