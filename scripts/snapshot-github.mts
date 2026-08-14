/**
 * Captures a GitHub snapshot to content/github-snapshot.json.
 *
 * The site renders this file whenever the live API is unreachable or
 * rate-limited, so the activity section never collapses to an empty state.
 * Re-run it occasionally to keep the fallback fresh:
 *
 *   npm run snapshot:github
 *
 * Set GITHUB_TOKEN first to also capture the contribution calendar — the
 * GraphQL endpoint that serves it requires authentication.
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  EXCLUDED_FROM_STATS,
  FEATURED_REPOS,
  MAX_REPOS,
} from "../content/github.ts";

const USER = "Omkie-111";
const OUT = path.join(process.cwd(), "content", "github-snapshot.json");

type RestRepo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
};

type GraphQlCalendarResponse = {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: {
            contributionDays: { date: string; contributionCount: number }[];
          }[];
        };
      };
    };
  };
};

const token = process.env.GITHUB_TOKEN;

function headers(): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchRepos(): Promise<RestRepo[]> {
  const res = await fetch(
    `https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`,
    { headers: headers() },
  );
  if (!res.ok) {
    throw new Error(`repos: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as RestRepo[];
}

async function fetchContributions() {
  if (!token) {
    console.warn(
      "! GITHUB_TOKEN not set — capturing without the contribution calendar.",
    );
    return { total: 0, days: [] as { date: string; count: number }[] };
  }

  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks { contributionDays { date contributionCount } }
          }
        }
      }
    }`;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USER } }),
  });

  if (!res.ok) {
    console.warn(`! contributions: ${res.status} — capturing without calendar.`);
    return { total: 0, days: [] };
  }

  const json = (await res.json()) as GraphQlCalendarResponse;
  const calendar =
    json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) {
    console.warn("! contributions: unexpected response — skipping calendar.");
    return { total: 0, days: [] };
  }

  return {
    total: calendar.totalContributions,
    days: calendar.weeks.flatMap((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
      })),
    ),
  };
}

const repos = await fetchRepos();
const byName = new Map(repos.map((r) => [r.name, r]));

const curated = FEATURED_REPOS.map((name) => byName.get(name))
  .filter((r): r is RestRepo => Boolean(r) && !r!.fork)
  .slice(0, MAX_REPOS)
  .map((r) => ({
    name: r.name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count,
    url: r.html_url,
    pushedAt: r.pushed_at,
    topics: r.topics ?? [],
  }));

const missing = FEATURED_REPOS.filter((name) => !byName.has(name));
if (missing.length > 0) {
  console.warn(`! FEATURED_REPOS not found on GitHub: ${missing.join(", ")}`);
}

const withoutDescription = curated.filter((r) => !r.description);
if (withoutDescription.length > 0) {
  console.warn(
    `! featured repos with no GitHub description (they will render bare): ${withoutDescription
      .map((r) => r.name)
      .join(", ")}`,
  );
}

const counted = repos.filter(
  (r) => !r.fork && !EXCLUDED_FROM_STATS.has(r.name) && r.language,
);
const tally = new Map<string, number>();
for (const repo of counted) {
  tally.set(repo.language!, (tally.get(repo.language!) ?? 0) + 1);
}
const total = counted.length || 1;
const languages = [...tally.entries()]
  .map(([name, count]) => ({
    name,
    percent: Math.round((count / total) * 1000) / 10,
  }))
  .sort((a, b) => b.percent - a.percent)
  .slice(0, 6);

const snapshot = {
  capturedAt: new Date().toISOString(),
  repos: curated,
  languages,
  contributions: await fetchContributions(),
};

fs.writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

console.log(`✓ wrote ${path.relative(process.cwd(), OUT)}`);
console.log(`  ${curated.length} repos · ${languages.length} languages · ${snapshot.contributions.days.length} calendar days`);
