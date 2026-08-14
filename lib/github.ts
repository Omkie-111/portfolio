import "server-only";

import { profile } from "@/content/profile";
import {
  EXCLUDED_FROM_STATS,
  FEATURED_REPOS,
  GITHUB_REVALIDATE_SECONDS,
  MAX_REPOS,
} from "@/content/github";
import { githubSnapshotSchema, type GithubSnapshot } from "@/content/schema";
import snapshotJson from "@/content/github-snapshot.json";

/**
 * GitHub data for the activity section.
 *
 * Fetched at build time and revalidated daily. If the API is unreachable or
 * rate-limited, the committed snapshot in content/github-snapshot.json renders
 * instead — the section degrades to slightly stale data rather than an empty
 * box. Regenerate the snapshot with `npm run snapshot:github`.
 */

export type GithubData = GithubSnapshot & {
  /** False when the committed snapshot was used. */
  live: boolean;
};

type RestRepo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
  archived: boolean;
};

function authHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchRepos(): Promise<RestRepo[]> {
  const res = await fetch(
    `https://api.github.com/users/${profile.githubUser}/repos?per_page=100&sort=pushed`,
    {
      headers: authHeaders(),
      next: { revalidate: GITHUB_REVALIDATE_SECONDS },
    },
  );

  if (!res.ok) {
    throw new Error(`GitHub repos: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as RestRepo[];
}

/**
 * Contribution calendar. The GraphQL API requires authentication, so this
 * returns null without GITHUB_TOKEN and the calendar is simply not rendered.
 */
export async function fetchContributions(): Promise<GithubSnapshot["contributions"] | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;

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
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login: profile.githubUser } }),
    next: { revalidate: GITHUB_REVALIDATE_SECONDS },
  });

  if (!res.ok) return null;

  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions: number;
            weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
          };
        };
      };
    };
  };

  const calendar =
    json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) return null;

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

/**
 * Primary-language mix across public repos, excluding forks and the scratch
 * repos listed in EXCLUDED_FROM_STATS. Counts repositories, not bytes — the
 * label in the UI says so.
 */
function languageMix(repos: RestRepo[]): GithubSnapshot["languages"] {
  const counted = repos.filter(
    (r) => !r.fork && !EXCLUDED_FROM_STATS.has(r.name) && r.language,
  );

  const tally = new Map<string, number>();
  for (const repo of counted) {
    tally.set(repo.language!, (tally.get(repo.language!) ?? 0) + 1);
  }

  const total = counted.length || 1;
  return [...tally.entries()]
    .map(([name, count]) => ({
      name,
      percent: Math.round((count / total) * 1000) / 10,
    }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 6);
}

/** Only the allowlisted repos, in the order they are listed. */
function curate(repos: RestRepo[]): GithubSnapshot["repos"] {
  const byName = new Map(repos.map((r) => [r.name, r]));

  return FEATURED_REPOS.map((name) => byName.get(name))
    .filter((r): r is RestRepo => Boolean(r) && !r!.fork)
    .slice(0, MAX_REPOS)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      url: repo.html_url,
      pushedAt: repo.pushed_at,
      topics: repo.topics ?? [],
    }));
}

/** Parsed once so a malformed snapshot fails loudly at build, not at request. */
const snapshot: GithubSnapshot = githubSnapshotSchema.parse(snapshotJson);

export async function getGithubData(): Promise<GithubData> {
  try {
    const repos = await fetchRepos();
    const contributions = await fetchContributions();

    return {
      capturedAt: new Date().toISOString(),
      repos: curate(repos),
      languages: languageMix(repos),
      // Snapshot contributions are used when no token is configured, so the
      // calendar still has something to show if it was captured with one.
      contributions: contributions ?? snapshot.contributions,
      live: true,
    };
  } catch (error) {
    console.warn(
      `[github] live fetch failed, using committed snapshot: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return { ...snapshot, live: false };
  }
}
