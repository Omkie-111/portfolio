import { z } from "zod";

/**
 * Schemas for the content source.
 *
 * Every data module below `content/` parses itself against one of these at
 * import time, so a malformed or half-edited entry fails the build rather than
 * rendering an empty section in production.
 */

/** How deeply something is actually known. Replaces fabricated skill "levels". */
export const depthSchema = z.enum(["built", "used", "familiar"]);
export type Depth = z.infer<typeof depthSchema>;

export const DEPTH_LABEL: Record<Depth, string> = {
  built: "Built in production",
  used: "Used in projects",
  familiar: "Familiar",
};

/**
 * A claim with a number in it. Structured rather than inlined in prose so the
 * same figure can render on the site, in the resume page, and in the generated
 * GitHub README without being retyped — which is how the three surfaces
 * drifted apart in the first place.
 */
export const metricSchema = z.object({
  /** Stable key used to reference this metric from copy. */
  id: z.string().min(1),
  /** The figure itself, e.g. "100K+" or "<2s". */
  value: z.string().min(1),
  /** What the figure counts, e.g. "calls / month". */
  unit: z.string().min(1),
  /** Short plain-language gloss. */
  label: z.string().min(1),
  /** Where the work happened — keeps every number attributable. */
  source: z.string().min(1),
});
export type Metric = z.infer<typeof metricSchema>;

export const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  /** Shown in the terminal and command palette. */
  hint: z.string().optional(),
});

export const capabilityGroupSchema = z.object({
  title: z.string().min(1),
  /** Mono kicker, e.g. "01". */
  index: z.string().min(1),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        depth: depthSchema,
      }),
    )
    .min(1),
});
export type CapabilityGroup = z.infer<typeof capabilityGroupSchema>;

export const profileSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  location: z.string().min(1),
  email: z.email(),
  phone: z.string().min(1),
  /** One-line hero statement. */
  tagline: z.string().min(1),
  /** Two-to-three sentence summary. Mirrors the resume's register. */
  summary: z.string().min(1),
  /** Current focus, rendered as the "Now" section. */
  now: z.object({
    company: z.string().min(1),
    since: z.string().min(1),
    lines: z.array(z.string().min(1)).min(1),
  }),
  links: z.object({
    github: z.string().min(1),
    linkedin: z.string().min(1),
    site: z.string().min(1),
    resume: z.string().min(1),
  }),
  githubUser: z.string().min(1),
  metrics: z.array(metricSchema).min(1),
  capabilities: z.array(capabilityGroupSchema).min(1),
  education: z.object({
    degree: z.string().min(1),
    institution: z.string().min(1),
    location: z.string().min(1),
    period: z.string().min(1),
  }),
});
export type Profile = z.infer<typeof profileSchema>;

export const roleSchema = z.object({
  company: z.string().min(1),
  /** Exactly as it reads on the resume. Do not paraphrase. */
  title: z.string().min(1),
  location: z.string().min(1),
  /** Display form, e.g. "08/2025 — Present". */
  period: z.string().min(1),
  /** ISO-ish sort key, e.g. "2025-08". */
  start: z.string().regex(/^\d{4}-\d{2}$/),
  end: z.union([z.string().regex(/^\d{4}-\d{2}$/), z.literal("present")]),
  /** Outcome-first bullets. */
  bullets: z.array(z.string().min(1)).min(1),
  stack: z.array(z.string().min(1)).min(1),
});
export type Role = z.infer<typeof roleSchema>;

export const projectSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "slug must be kebab-case"),
  title: z.string().min(1),
  /** Where it was built. */
  org: z.string().min(1),
  period: z.string().min(1),
  /** Sort key, newest first. */
  start: z.string().regex(/^\d{4}-\d{2}$/),
  /** One-line summary for the index row. */
  blurb: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  /** Metric ids from profile.metrics. Validated by scripts/check-content.ts. */
  metricIds: z.array(z.string()),
  /**
   * True when a full MDX case study exists at
   * `content/case-studies/<slug>.mdx`. Also validated by check-content.
   */
  caseStudy: z.boolean(),
  /** Optional public repo. Omitted when the work is closed-source. */
  repo: z.string().optional(),
  /** Set when the work is proprietary, so the UI can say so plainly. */
  closedSource: z.boolean().default(false),
});
export type Project = z.infer<typeof projectSchema>;

/**
 * A `YYYY-MM-DD` date.
 *
 * YAML parses an unquoted date-like scalar into a JS `Date`, so frontmatter
 * arrives as either a Date or a string depending on whether the author quoted
 * it. Normalising here means neither form is a mistake. (A date-only YAML value
 * parses as UTC midnight, so slicing the ISO string is lossless.)
 */
const isoDate = z.preprocess(
  (value) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : value,
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD"),
);

/** Frontmatter for `content/case-studies/*.mdx`. */
export const caseStudyFrontmatterSchema = z.object({
  /** Must match a project slug. */
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  /** Short "the problem" framing shown above the body. */
  problem: z.string().min(1),
  role: z.string().min(1),
  updated: isoDate,
});
export type CaseStudyFrontmatter = z.infer<typeof caseStudyFrontmatterSchema>;

/** Frontmatter for `content/writing/*.mdx`. */
export const postFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: isoDate,
  tags: z.array(z.string().min(1)).default([]),
  draft: z.boolean().default(false),
});
export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>;

/** Shape of `content/github-snapshot.json`, the offline fallback. */
export const githubSnapshotSchema = z.object({
  capturedAt: z.string(),
  repos: z.array(
    z.object({
      name: z.string(),
      description: z.string().nullable(),
      language: z.string().nullable(),
      stars: z.number(),
      url: z.string(),
      pushedAt: z.string(),
      topics: z.array(z.string()).default([]),
    }),
  ),
  languages: z.array(z.object({ name: z.string(), percent: z.number() })),
  contributions: z.object({
    total: z.number(),
    /** Flat list of day cells, oldest first. */
    days: z.array(z.object({ date: z.string(), count: z.number() })),
  }),
});
export type GithubSnapshot = z.infer<typeof githubSnapshotSchema>;
