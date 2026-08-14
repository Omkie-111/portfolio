import { profile } from "@/content/profile";
import { getGithubData } from "@/lib/github";
import { ArrowUpRight, Star } from "@/components/icons";
import { Section, Tag } from "@/components/ui";

/** Five buckets, so the calendar reads at a glance without a colour scale. */
function intensityClass(count: number): string {
  if (count === 0) return "bg-rule";
  if (count < 3) return "bg-accent/25";
  if (count < 6) return "bg-accent/45";
  if (count < 10) return "bg-accent/70";
  return "bg-accent";
}

function chunkWeeks(days: { date: string; count: number }[]) {
  const weeks: { date: string; count: number }[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

export async function GithubActivity() {
  const data = await getGithubData();
  const weeks = chunkWeeks(data.contributions.days);
  const hasCalendar = weeks.length > 0;

  return (
    <Section
      index="05"
      title="GitHub"
      id="github"
      aside={data.live ? "live" : "cached"}
    >
      {/* Language mix — labelled precisely so the number isn't overread. */}
      {data.languages.length > 0 ? (
        <div className="mb-9">
          <p className="label mb-2.5">
            Primary language across public repos
          </p>
          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-rule">
            {data.languages.map((lang, i) => (
              <div
                key={lang.name}
                style={{ width: `${lang.percent}%` }}
                className={
                  i === 0
                    ? "bg-accent"
                    : i === 1
                      ? "bg-accent/60"
                      : i === 2
                        ? "bg-accent/40"
                        : "bg-accent/25"
                }
                title={`${lang.name} — ${lang.percent}%`}
              />
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
            {data.languages.map((lang) => (
              <li
                key={lang.name}
                className="font-mono text-2xs tabular-nums text-fg-subtle"
              >
                <span className="text-fg">{lang.name}</span> {lang.percent}%
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Contribution calendar. Only rendered when a token captured one. */}
      {hasCalendar ? (
        <div className="mb-9">
          <p className="label mb-2.5">
            {data.contributions.total.toLocaleString()} contributions · past year
          </p>
          <div className="overflow-x-auto pb-1">
            <div className="flex gap-[3px]" role="img" aria-label={`${data.contributions.total} contributions in the past year`}>
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-[3px]">
                  {week.map((day) => (
                    <span
                      key={day.date}
                      className={`size-[9px] rounded-[1px] ${intensityClass(day.count)}`}
                      title={`${day.date}: ${day.count} contribution${day.count === 1 ? "" : "s"}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Curated repositories. */}
      <ul className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-2">
        {data.repos.map((repo) => (
          <li key={repo.name} className="bg-bg">
            <a
              href={repo.url}
              target="_blank"
              rel="noreferrer noopener"
              className="group flex h-full flex-col p-4 transition-colors hover:bg-bg-subtle"
            >
              <div className="flex items-center gap-2">
                <span className="truncate font-mono text-xs text-fg">
                  {repo.name}
                </span>
                {repo.stars > 0 ? (
                  <span className="inline-flex items-center gap-1 font-mono text-2xs tabular-nums text-fg-subtle">
                    <Star className="size-3" />
                    {repo.stars}
                  </span>
                ) : null}
                <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-fg-subtle transition-colors group-hover:text-accent" />
              </div>

              {repo.description ? (
                <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-fg-muted">
                  {repo.description}
                </p>
              ) : null}

              <div className="mt-3 flex items-center gap-2">
                {repo.language ? <Tag>{repo.language}</Tag> : null}
                <time
                  dateTime={repo.pushedAt}
                  className="ml-auto font-mono text-2xs text-fg-subtle"
                >
                  {repo.pushedAt.slice(0, 7)}
                </time>
              </div>
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-4 font-mono text-2xs leading-relaxed text-fg-subtle">
        A selected set of public repositories — most of my recent work is
        proprietary and lives in private company repos.{" "}
        <a
          href={profile.links.github}
          target="_blank"
          rel="noreferrer noopener"
          className="text-fg-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-fg"
        >
          All repos on GitHub
        </a>
      </p>
    </Section>
  );
}
