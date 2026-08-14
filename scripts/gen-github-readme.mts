/**
 * Generates the GitHub profile README for github.com/Omkie-111 from the same
 * content modules the site renders.
 *
 * Nobody hand-edits the output. That is the point: the previous README had
 * drifted into claiming a model that does not exist ("GPT-4.2"), four metrics
 * that appeared on no résumé, and two dead portfolio links. None of that can
 * recur while the file is generated from `content/`.
 *
 *   npm run gen:readme
 *
 * Output goes to ../github-profile/README.md (a sibling of this project, where
 * the verbatim backup of the old README also lives). Copy it into the
 * Omkie-111/Omkie-111 repo to publish — see that folder's PUBLISHING.md.
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { profile, metric } from "../content/profile.ts";
import { experience } from "../content/experience.ts";
import { projects } from "../content/projects.ts";
import { DEPTH_LABEL } from "../content/schema.ts";
import snapshot from "../content/github-snapshot.json" with { type: "json" };

const OUT_DIR = path.resolve(process.cwd(), "..", "github-profile");
const OUT = path.join(OUT_DIR, "README.md");

/** The deployed site. Override once the rebuilt site has its final domain. */
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? profile.links.site;

/**
 * Block-letter banner. Trimmed of surrounding newlines only — a plain `.trim()`
 * eats the leading space on the first row and shears the "O" out of alignment.
 */
const BANNER = String.raw`
 ██████  ███    ███     ██████   █████   ██████ ██   ██  █████  ██    ██ ██      ██
██    ██ ████  ████     ██   ██ ██   ██ ██      ██   ██ ██   ██ ██    ██ ██      ██
██    ██ ██ ████ ██     ██████  ███████ ██      ███████ ███████ ██    ██ ██      ██
██    ██ ██  ██  ██     ██      ██   ██ ██      ██   ██ ██   ██ ██    ██ ██      ██
 ██████  ██      ██     ██      ██   ██  ██████ ██   ██ ██   ██  ██████  ███████ ██
`.replace(/^\n+|\n+$/g, "");

const headlineIds = [
  "calls-per-month",
  "pipeline-latency",
  "finetune-accuracy",
  "enterprise-clients",
];

// --- pieces ----------------------------------------------------------------

function header(): string {
  const facts = [
    `role      ${profile.role}`,
    `now       ${profile.now.company}  ·  since ${profile.now.since}`,
    `where     ${profile.location}`,
    `focus     agent orchestration · evaluation · inference optimization`,
  ].join("\n");

  return `\`\`\`
${BANNER}

${facts}
\`\`\`

<p align="center">
  <a href="${SITE}"><b>Portfolio</b></a> ·
  <a href="${profile.links.linkedin}">LinkedIn</a> ·
  <a href="mailto:${profile.email}">Email</a> ·
  <a href="${SITE}/resume">Résumé</a>
</p>`;
}

function about(): string {
  return `## whoami

${profile.summary}

> ${profile.tagline}`;
}

function now(): string {
  const lines = profile.now.lines.map((line) => `- ${line}`).join("\n");
  return `## Currently — ${profile.now.company}

${lines}`;
}

/**
 * Mermaid renders natively on GitHub, so the diagram is real markup rather than
 * an image from a third-party service that breaks when it rate-limits.
 */
function diagram(): string {
  return `## How the conversation simulator fits together

\`\`\`mermaid
flowchart LR
  KB["Client decision trees<br/>+ knowledge base"] --> GEN["Scenario<br/>generation"]
  GEN --> LOOP["Live voice loop<br/>STT → LLM → TTS"]
  LOOP --> REC["Transcript<br/>+ screen capture"]
  REC --> T1["Tier 1<br/>deterministic<br/>policy checks"]
  REC --> T2["Tier 2<br/>LLM-as-judge<br/>rubrics"]
  REC --> T3["Tier 3<br/>VLM screen<br/>navigation"]
  T1 --> OUT["Per-criterion<br/>scored report"]
  T2 --> OUT
  T3 --> OUT
\`\`\`

Deterministic checks run before any model judges anything — a certification
score a supervisor cannot explain is worse than no score at all.
[Full write-up →](${SITE}/work/ai-conversation-simulator)`;
}

function numbers(): string {
  const rows = headlineIds
    .map((id) => {
      const m = metric(id);
      return `| \`${m.value}\` | ${m.unit} | ${m.label} | ${m.source} |`;
    })
    .join("\n");

  return `## Numbers I can defend

| | | | |
| --- | --- | --- | --- |
${rows}

<sub>Every figure here also appears on my résumé. If it is not on the résumé, it is not on this page.</sub>`;
}

function work(): string {
  const withStudies = projects.filter((p) => p.caseStudy);
  const rest = projects.filter((p) => !p.caseStudy);

  const studyRows = withStudies
    .map(
      (p) =>
        `| **[${p.title}](${SITE}/work/${p.slug})** | ${p.org} | ${p.period} | ${p.stack.slice(0, 4).join(", ")} |`,
    )
    .join("\n");

  const restRows = rest
    .map(
      (p) =>
        `| ${p.title} | ${p.org} | ${p.period} | ${p.stack.slice(0, 4).join(", ")} |`,
    )
    .join("\n");

  return `## Selected work

Case studies — architecture, tradeoffs, and what I'd change:

| Project | Where | When | Stack |
| --- | --- | --- | --- |
${studyRows}

Also shipped:

| Project | Where | When | Stack |
| --- | --- | --- | --- |
${restRows}

<sub>This work is proprietary, so there is no repository to link. The case
studies describe the design and the reasoning, not the implementation.</sub>`;
}

function capabilities(): string {
  const blocks = profile.capabilities
    .map((group) => {
      const byDepth = (["built", "used", "familiar"] as const)
        .map((depth) => {
          const items = group.items.filter((i) => i.depth === depth);
          if (items.length === 0) return null;
          return `- **${DEPTH_LABEL[depth]}** — ${items.map((i) => i.name).join(", ")}`;
        })
        .filter(Boolean)
        .join("\n");

      return `<details>
<summary><b>${group.index} · ${group.title}</b></summary>

${byDepth}

</details>`;
    })
    .join("\n\n");

  return `## Capabilities

Tagged by how deeply I've actually used each one, rather than an invented
percentage.

${blocks}`;
}

function history(): string {
  const rows = experience
    .map(
      (role) =>
        `| **${role.title}** | ${role.company} | ${role.period} | ${role.location} |`,
    )
    .join("\n");

  return `## Where I've worked

| Role | Company | When | Where |
| --- | --- | --- | --- |
${rows}

${profile.education.degree} — ${profile.education.institution}, ${profile.education.period}`;
}

function repos(): string {
  if (snapshot.repos.length === 0) return "";

  const rows = snapshot.repos
    .map((repo) => {
      const description = repo.description?.trim() || "—";
      const language = repo.language ?? "—";
      return `| [${repo.name}](${repo.url}) | ${language} | ${description} |`;
    })
    .join("\n");

  return `## A few public repos

| Repo | Language | What it is |
| --- | --- | --- |
${rows}

<sub>Older side projects, kept because they're public. My recent work lives in
private company repos — the case studies above are the better read.</sub>`;
}

function footer(): string {
  return `## Get in touch

Building something with LLMs in production — agents, retrieval, evaluation,
inference? I'd like to hear about it.

**[${profile.email}](mailto:${profile.email})** · [LinkedIn](${profile.links.linkedin}) · [${SITE.replace(/^https?:\/\//, "")}](${SITE})

<sub>This README is generated from the same typed content source as my
portfolio site, so the two cannot disagree. Regenerate with
\`npm run gen:readme\`.</sub>`;
}

// --- assemble --------------------------------------------------------------

const readme = [
  header(),
  about(),
  now(),
  numbers(),
  diagram(),
  work(),
  capabilities(),
  history(),
  repos(),
  footer(),
]
  .filter(Boolean)
  .join("\n\n---\n\n");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT, `${readme}\n`, "utf8");

console.log(`✓ wrote ${OUT}`);
console.log(
  `  ${readme.split("\n").length} lines · site ${SITE} · ${snapshot.repos.length} repos`,
);
if (!process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn(
    "! NEXT_PUBLIC_SITE_URL not set — links point at profile.links.site.\n" +
      "  Set it to the new domain and re-run before publishing.",
  );
}
