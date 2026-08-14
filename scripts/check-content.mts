/**
 * Content integrity check. Runs before every build (see the `prebuild` script).
 *
 * This exists because the three surfaces — résumé, portfolio, GitHub profile —
 * had drifted into disagreeing about job titles, dates, project lists and
 * metrics. Fixing the copy once would not have stopped it happening again, so
 * the invariants are asserted here instead:
 *
 *   1. Every metric id referenced by a project resolves in profile.metrics.
 *   2. Every metric in profile.metrics is actually used somewhere.
 *   3. `caseStudy: true` <-> content/case-studies/<slug>.mdx exists.
 *   4. Case-study frontmatter slugs match their filename and a real project.
 *   5. Post frontmatter parses.
 *   6. No retired claim reappears anywhere in content/.
 *
 * Exits non-zero on any failure, which fails the build.
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import matter from "gray-matter";
import { profile } from "../content/profile.ts";
import { projects } from "../content/projects.ts";
import { experience } from "../content/experience.ts";
import {
  caseStudyFrontmatterSchema,
  postFrontmatterSchema,
} from "../content/schema.ts";

const ROOT = process.cwd();
const CASE_DIR = path.join(ROOT, "content", "case-studies");
const WRITING_DIR = path.join(ROOT, "content", "writing");

const errors: string[] = [];
const warnings: string[] = [];

function fail(message: string) {
  errors.push(message);
}
function warn(message: string) {
  warnings.push(message);
}

// --- 1 & 2: metric references resolve, and none are orphaned ---------------

const metricIds = new Set(profile.metrics.map((m) => m.id));
const referenced = new Set<string>();

for (const project of projects) {
  for (const id of project.metricIds) {
    if (!metricIds.has(id)) {
      fail(
        `projects.ts: "${project.slug}" references unknown metric "${id}". ` +
          `Add it to profile.metrics or fix the id.`,
      );
    }
    referenced.add(id);
  }
}

for (const id of metricIds) {
  if (!referenced.has(id)) {
    warn(
      `profile.ts: metric "${id}" is defined but never referenced by a project ` +
        `or the hero. It will not appear anywhere on the site.`,
    );
  }
}

// --- 3 & 4: case studies line up with projects -----------------------------

const caseFiles = fs.existsSync(CASE_DIR)
  ? fs.readdirSync(CASE_DIR).filter((f) => f.endsWith(".mdx"))
  : [];
const caseSlugs = new Set(caseFiles.map((f) => f.replace(/\.mdx$/, "")));

for (const project of projects) {
  if (project.caseStudy && !caseSlugs.has(project.slug)) {
    fail(
      `projects.ts: "${project.slug}" has caseStudy: true but ` +
        `content/case-studies/${project.slug}.mdx does not exist.`,
    );
  }
  if (!project.caseStudy && caseSlugs.has(project.slug)) {
    fail(
      `content/case-studies/${project.slug}.mdx exists but projects.ts has ` +
        `caseStudy: false — the page would be unreachable.`,
    );
  }
}

const projectSlugs = new Set(projects.map((p) => p.slug));

for (const file of caseFiles) {
  const slug = file.replace(/\.mdx$/, "");
  const raw = fs.readFileSync(path.join(CASE_DIR, file), "utf8");
  const parsed = caseStudyFrontmatterSchema.safeParse(matter(raw).data);

  if (!parsed.success) {
    fail(
      `content/case-studies/${file}: invalid frontmatter — ` +
        JSON.stringify(parsed.error.flatten().fieldErrors),
    );
    continue;
  }
  if (parsed.data.slug !== slug) {
    fail(
      `content/case-studies/${file}: frontmatter slug "${parsed.data.slug}" ` +
        `does not match the filename "${slug}".`,
    );
  }
  if (!projectSlugs.has(slug)) {
    fail(
      `content/case-studies/${file}: no project in projects.ts has slug "${slug}".`,
    );
  }
}

// --- 5: posts parse --------------------------------------------------------

const postFiles = fs.existsSync(WRITING_DIR)
  ? fs.readdirSync(WRITING_DIR).filter((f) => f.endsWith(".mdx"))
  : [];

for (const file of postFiles) {
  const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
  const parsed = postFrontmatterSchema.safeParse(matter(raw).data);
  if (!parsed.success) {
    fail(
      `content/writing/${file}: invalid frontmatter — ` +
        JSON.stringify(parsed.error.flatten().fieldErrors),
    );
  }
}

/* --- 6: retired claims must not come back --------------------------------
 *
 * These appeared on the old GitHub profile README but on no résumé, so they
 * were retired when the résumé was made authoritative. "GPT-4.2" and
 * "GPT-4-mini" are not real model names. If any of these is genuinely
 * defensible, add it to the résumé first, then remove it from this list —
 * that ordering is the whole point.
 */
const RETIRED: { pattern: RegExp; note: string }[] = [
  { pattern: /\bGPT-4\.2\b/i, note: "not a real model name" },
  { pattern: /\bGPT-4-mini\b/i, note: "not a real model name (GPT-4o mini)" },
  { pattern: /90%\s*(speech|stt|transcription)/i, note: "README-only claim" },
  { pattern: /35%\s*(performance|perf|improvement)/i, note: "README-only claim" },
  { pattern: /10K\+?\s*concurrent/i, note: "README-only claim" },
  { pattern: /30%\s*(reduction|fewer).{0,20}production/i, note: "README-only claim" },
  { pattern: /\bBioPrid\b/i, note: "not on the authoritative résumé" },
  { pattern: /\bTuneMentor\b/i, note: "not on the authoritative résumé" },
  { pattern: /\bStudyAsan\b/i, note: "not on the authoritative résumé" },
  { pattern: /Transform\s+Tomorrow/i, note: "retired marketing copy" },
];

/**
 * Strip comments so the scan sees values, not prose.
 *
 * The content modules deliberately *document* the retired claims — explaining
 * why "90% STT accuracy" was dropped is useful context that must not itself
 * trip the check. A character scanner rather than a regex, because a regex
 * would treat the `//` in a URL string as the start of a comment and silently
 * blind the rest of that line.
 */
function stripComments(source: string): string {
  let out = "";
  let i = 0;
  let quote: string | null = null;

  while (i < source.length) {
    const char = source[i];
    const next = source[i + 1];

    if (quote) {
      if (char === "\\") {
        out += char + (next ?? "");
        i += 2;
        continue;
      }
      if (char === quote) quote = null;
      out += char;
      i += 1;
      continue;
    }

    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      out += char;
      i += 1;
      continue;
    }

    if (char === "/" && next === "/") {
      while (i < source.length && source[i] !== "\n") i += 1;
      continue;
    }

    if (char === "/" && next === "*") {
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) {
        i += 1;
      }
      i += 2;
      continue;
    }

    out += char;
    i += 1;
  }

  return out;
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(ts|tsx|mdx|json)$/.test(entry.name) ? [full] : [];
  });
}

for (const file of walk(path.join(ROOT, "content"))) {
  const raw = fs.readFileSync(file, "utf8");
  // MDX and JSON carry no code comments; only the TS modules need stripping.
  const text = /\.(ts|tsx)$/.test(file) ? stripComments(raw) : raw;

  for (const { pattern, note } of RETIRED) {
    const match = text.match(pattern);
    if (match) {
      fail(
        `${path.relative(ROOT, file)}: retired claim "${match[0]}" (${note}). ` +
          `See the RETIRED list in scripts/check-content.mts.`,
      );
    }
  }
}

// --- sanity: résumé-exact roles are present -------------------------------

const EXPECTED_ROLES = [
  { company: "Knowmax", period: "08/2025 — Present" },
  { company: "Darwix AI", period: "01/2025 — 08/2025" },
  { company: "Xeloop Media", period: "01/2024 — 12/2024" },
];

for (const expected of EXPECTED_ROLES) {
  const role = experience.find((r) => r.company === expected.company);
  if (!role) {
    fail(`experience.ts: missing role at ${expected.company}.`);
  } else if (role.period !== expected.period) {
    fail(
      `experience.ts: ${expected.company} period is "${role.period}", ` +
        `résumé says "${expected.period}".`,
    );
  }
}

// --- report ---------------------------------------------------------------

for (const message of warnings) {
  console.warn(`  warn  ${message}`);
}

if (errors.length > 0) {
  console.error(`\n✗ content check failed (${errors.length}):\n`);
  for (const message of errors) {
    console.error(`  error  ${message}`);
  }
  console.error("");
  process.exit(1);
}

console.log(
  `✓ content check passed — ${projects.length} projects, ${caseFiles.length} case studies, ` +
    `${postFiles.length} posts, ${profile.metrics.length} metrics, ${experience.length} roles`,
);
