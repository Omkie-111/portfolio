import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { metric } from "@/content/profile";
import { caseStudyProjects, projectBySlug } from "@/content/projects";
import { readCaseStudy } from "@/lib/content-fs";
import { Mdx } from "@/components/mdx";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { Container, Tag } from "@/components/ui";

export function generateStaticParams() {
  return caseStudyProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const study = readCaseStudy(slug);
  if (!study) return {};

  return {
    title: study.frontmatter.title,
    description: study.frontmatter.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      type: "article",
      title: study.frontmatter.title,
      description: study.frontmatter.summary,
      url: `/work/${slug}`,
    },
  };
}

export default async function CaseStudyPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;

  const study = readCaseStudy(slug);
  const project = projectBySlug(slug);
  if (!study || !project) notFound();

  const metrics = project.metricIds.map((id) => metric(id));

  // Next/previous within the case-study set, so a reader can keep going.
  const index = caseStudyProjects.findIndex((p) => p.slug === slug);
  const next = caseStudyProjects[index + 1];

  return (
    <Container className="py-12 sm:py-14">
      <Link
        href="/work"
        className="group inline-flex items-center gap-2 font-mono text-2xs text-fg-subtle transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
        All work
      </Link>

      <article className="mt-8">
        <header className="border-b border-rule pb-8">
          <p className="label">
            {project.org} · {project.period}
          </p>

          <h1 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[2rem]">
            {study.frontmatter.title}
          </h1>

          <p className="mt-5 max-w-2xl text-[0.9375rem] leading-relaxed text-fg-muted">
            {study.frontmatter.summary}
          </p>

          {/* The one-line framing of the problem, set apart from the summary. */}
          <p className="mt-6 max-w-2xl border-l-2 border-accent pl-4 text-sm italic leading-relaxed text-fg">
            {study.frontmatter.problem}
          </p>

          <dl className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-[7rem_1fr]">
            <dt className="label">My role</dt>
            <dd className="text-sm text-fg-muted">{study.frontmatter.role}</dd>

            <dt className="label">Stack</dt>
            <dd className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <Tag key={tech}>{tech}</Tag>
              ))}
            </dd>

            {metrics.length > 0 ? (
              <>
                <dt className="label">Results</dt>
                <dd className="space-y-1.5">
                  {metrics.map((m) => (
                    <p key={m.id} className="text-sm text-fg-muted">
                      <span className="font-mono tabular-nums text-fg">
                        {m.value}
                      </span>{" "}
                      {m.unit} — {m.label}
                    </p>
                  ))}
                </dd>
              </>
            ) : null}
          </dl>

          {project.closedSource ? (
            <p className="mt-7 font-mono text-2xs leading-relaxed text-fg-subtle">
              Proprietary work — no source or screenshots. This describes the
              design and the reasoning, not the implementation.
            </p>
          ) : null}
        </header>

        <div className="prose-eng mt-10">
          <Mdx source={study.body} />
        </div>

        <footer className="mt-14 border-t border-rule pt-6">
          <p className="font-mono text-2xs text-fg-subtle">
            Updated{" "}
            <time dateTime={study.frontmatter.updated}>
              {study.frontmatter.updated}
            </time>
          </p>

          {next ? (
            <Link
              href={`/work/${next.slug}`}
              className="group mt-6 flex items-center justify-between gap-4 rounded-sm border border-rule p-4 transition-colors hover:bg-bg-subtle"
            >
              <span className="min-w-0">
                <span className="label">Next case study</span>
                <span className="mt-1.5 block truncate text-sm font-medium text-fg">
                  {next.title}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-fg-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
            </Link>
          ) : null}
        </footer>
      </article>
    </Container>
  );
}
