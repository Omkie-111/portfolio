import type { Metadata } from "next";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { DEPTH_LABEL } from "@/content/schema";
import { Download } from "@/components/icons";
import { PrintButton } from "@/components/print-button";
import { resumePdfExists } from "@/lib/resume";

export const metadata: Metadata = {
  title: "Résumé",
  description: `${profile.name} — ${profile.role}. Experience, capabilities and selected work.`,
  alternates: { canonical: "/resume" },
};

/**
 * Print-optimised résumé rendered from the same content source as the rest of
 * the site, so it cannot disagree with the home page. The `@media print` block
 * in globals.css flattens colours and hides anything marked
 * `data-print="hide"` — including the site header and footer.
 */
export default function ResumePage() {
  const caseStudies = projects.filter((p) => p.caseStudy);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 print:max-w-none print:px-0 print:py-0">
      {/* Screen-only action bar. */}
      <div
        data-print="hide"
        className="mb-10 flex flex-wrap items-center gap-3 border-b border-rule pb-6"
      >
        {/* Only offered when the file is actually present in public/. */}
        {resumePdfExists ? (
          <a
            href={profile.links.resume}
            download
            className="inline-flex h-9 items-center gap-2 rounded-sm bg-fg px-3.5 font-mono text-xs text-bg transition-opacity hover:opacity-88"
          >
            Download PDF
            <Download className="size-3.5" />
          </a>
        ) : null}
        <PrintButton />
        <p className="ml-auto font-mono text-2xs text-fg-subtle">
          Same source as the site — these cannot disagree.
        </p>
      </div>

      <header>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-fg">
          {profile.name}
        </h1>
        <p className="mt-1 font-mono text-sm text-fg-muted">{profile.role}</p>

        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-2xs text-fg-muted">
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>{profile.phone}</li>
          <li>{profile.location}</li>
          <li>
            <a href={profile.links.github}>
              {profile.links.github.replace("https://", "")}
            </a>
          </li>
          <li>
            <a href={profile.links.linkedin}>
              {profile.links.linkedin.replace("https://", "")}
            </a>
          </li>
        </ul>
      </header>

      <ResumeSection title="Summary">
        <p className="text-sm leading-relaxed text-fg-muted">
          {profile.summary}
        </p>
      </ResumeSection>

      <ResumeSection title="Experience">
        <div className="space-y-6">
          {experience.map((role) => (
            <article key={`${role.company}-${role.start}`} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-sm font-semibold text-fg">
                  {role.title}
                  <span className="font-normal text-fg-muted">
                    {" · "}
                    {role.company}
                  </span>
                </h3>
                <p className="font-mono text-2xs tabular-nums text-fg-subtle">
                  {role.period} · {role.location}
                </p>
              </div>

              <ul className="mt-2 space-y-1.5">
                {role.bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="relative pl-3.5 text-sm leading-relaxed text-fg-muted"
                  >
                    <span
                      className="absolute left-0 top-[0.65em] h-px w-2 bg-fg-subtle"
                      aria-hidden="true"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </ResumeSection>

      <ResumeSection title="Capabilities">
        <dl className="space-y-2.5">
          {profile.capabilities.map((group) => (
            <div
              key={group.index}
              className="grid gap-x-4 sm:grid-cols-[9rem_1fr]"
            >
              <dt className="font-mono text-2xs uppercase tracking-[0.06em] text-fg">
                {group.title}
              </dt>
              <dd className="text-sm leading-relaxed text-fg-muted">
                {group.items.map((item) => item.name).join(" · ")}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 font-mono text-2xs text-fg-subtle">
          Depth is listed per item on the site:{" "}
          {Object.values(DEPTH_LABEL).join(" / ").toLowerCase()}.
        </p>
      </ResumeSection>

      <ResumeSection title="Selected projects">
        <div className="space-y-4">
          {caseStudies.map((project) => (
            <article key={project.slug} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-sm font-semibold text-fg">
                  {project.title}
                  <span className="font-normal text-fg-muted">
                    {" · "}
                    {project.org}
                  </span>
                </h3>
                <p className="font-mono text-2xs tabular-nums text-fg-subtle">
                  {project.period}
                </p>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                {project.blurb}
              </p>
            </article>
          ))}
        </div>
      </ResumeSection>

      <ResumeSection title="Education">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-sm font-semibold text-fg">
            {profile.education.degree}
            <span className="font-normal text-fg-muted">
              {" · "}
              {profile.education.institution}
            </span>
          </h3>
          <p className="font-mono text-2xs tabular-nums text-fg-subtle">
            {profile.education.period} · {profile.education.location}
          </p>
        </div>
      </ResumeSection>
    </div>
  );
}

function ResumeSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 border-b border-rule pb-1.5 font-mono text-2xs font-medium uppercase tracking-[0.1em] text-fg">
        {title}
      </h2>
      {children}
    </section>
  );
}
