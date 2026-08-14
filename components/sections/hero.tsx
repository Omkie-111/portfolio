import Link from "next/link";
import { profile } from "@/content/profile";
import { ArrowRight, Download } from "@/components/icons";
import { TerminalHint } from "@/components/overlay-triggers";
import { Container, StatusDot } from "@/components/ui";
import { resumeHref, resumePdfExists } from "@/lib/resume";
import { personalStats } from "@/lib/stats";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-rule">
      {/* Faint engineering grid, masked out toward the bottom. */}
      <div
        className="pointer-events-none absolute inset-0 grid-field"
        aria-hidden="true"
      />

      <Container className="relative py-16 sm:py-24">
        <p className="label animate-rise">
          <StatusDot label={`${profile.role} · ${profile.location}`} />
        </p>

        <h1
          className="mt-6 max-w-3xl text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-fg animate-rise sm:text-[2.75rem]"
          style={{ animationDelay: "60ms" }}
        >
          {profile.tagline}
        </h1>

        <p
          className="mt-6 max-w-2xl text-[0.9375rem] leading-relaxed text-fg-muted animate-rise sm:text-base"
          style={{ animationDelay: "120ms" }}
        >
          {profile.summary}
        </p>

        {/* Personal headline stats — about Om, not a former employer's
            product. Computed from experience.ts/projects.ts so they can't
            go stale as new roles or projects are added. */}
        <dl
          className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-rule pt-6 animate-rise sm:grid-cols-4"
          style={{ animationDelay: "180ms" }}
        >
          {personalStats().map((stat) => (
            <div key={stat.unit}>
              <dt className="font-mono text-xl tabular-nums tracking-tight text-fg sm:text-2xl">
                {stat.value}
              </dt>
              <dd className="mt-1 font-mono text-2xs uppercase tracking-[0.08em] text-fg-subtle">
                {stat.unit}
              </dd>
            </div>
          ))}
        </dl>

        <div
          className="mt-10 flex flex-wrap items-center gap-3 animate-rise"
          style={{ animationDelay: "240ms" }}
        >
          <Link
            href="/work"
            className="group inline-flex h-10 items-center gap-2 rounded-sm bg-fg px-4 font-mono text-xs text-bg transition-opacity hover:opacity-88"
          >
            View work
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>

          {/* Links to the PDF when it exists, otherwise to the /resume page —
              never to a download that 404s. */}
          <a
            href={resumeHref}
            className="inline-flex h-10 items-center gap-2 rounded-sm border border-rule-strong px-4 font-mono text-xs text-fg transition-colors hover:bg-bg-subtle"
            {...(resumePdfExists ? { download: true } : {})}
          >
            Résumé
            {resumePdfExists ? (
              <Download className="size-3.5" />
            ) : (
              <ArrowRight className="size-3.5" />
            )}
          </a>

          <span className="ml-1 hidden font-mono text-2xs sm:inline">
            <TerminalHint />
          </span>
        </div>
      </Container>
    </section>
  );
}
