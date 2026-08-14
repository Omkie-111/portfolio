import Link from "next/link";
import type { Project } from "@/content/schema";
import { metric } from "@/content/profile";
import { ArrowRight } from "./icons";
import { Tag } from "./ui";

/**
 * Numbered project rows separated by hairlines — no card grid.
 *
 * Most of this work is proprietary, so a row links out only when a written case
 * study exists. Rows without one say so plainly rather than dead-ending on a
 * link that goes nowhere (the old GitHub README pointed every project at the
 * profile root).
 */
export function ProjectList({
  projects,
  startIndex = 1,
}: {
  projects: Project[];
  startIndex?: number;
}) {
  return (
    <ol className="border-t border-rule">
      {projects.map((project, i) => {
        const number = String(startIndex + i).padStart(2, "0");
        const metrics = project.metricIds.map((id) => metric(id));

        const body = (
          <>
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-2xs tabular-nums text-accent">
                {number}
              </span>
              <h3 className="flex-1 text-[0.9375rem] font-medium tracking-tight text-fg">
                {project.title}
              </h3>
              <span className="hidden shrink-0 font-mono text-2xs text-fg-subtle sm:block">
                {project.org}
              </span>
              <span className="hidden shrink-0 font-mono text-2xs tabular-nums text-fg-subtle md:block">
                {project.period}
              </span>
              {project.caseStudy ? (
                <ArrowRight className="size-4 shrink-0 text-fg-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
              ) : (
                <span className="size-4 shrink-0" aria-hidden="true" />
              )}
            </div>

            <p className="mt-2.5 max-w-2xl pl-0 text-sm leading-relaxed text-fg-muted sm:pl-9">
              {project.blurb}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:pl-9">
              {project.stack.map((tech) => (
                <Tag key={tech}>{tech}</Tag>
              ))}
            </div>

            {metrics.length > 0 ? (
              <dl className="mt-3.5 flex flex-wrap gap-x-6 gap-y-1.5 sm:pl-9">
                {metrics.map((m) => (
                  <div key={m.id} className="flex items-baseline gap-1.5">
                    <dt className="font-mono text-xs tabular-nums text-fg">
                      {m.value}
                    </dt>
                    <dd className="font-mono text-2xs text-fg-subtle">
                      {m.unit}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <p className="mt-3 font-mono text-2xs text-fg-subtle sm:pl-9">
              {project.caseStudy ? (
                <span className="text-accent">Read the case study</span>
              ) : project.closedSource ? (
                "Proprietary · source not public"
              ) : null}
              <span className="sm:hidden">
                {" · "}
                {project.org} · {project.period}
              </span>
            </p>
          </>
        );

        return (
          <li key={project.slug} className="border-b border-rule">
            {project.caseStudy ? (
              <Link
                href={`/work/${project.slug}`}
                className="group block px-1 py-6 transition-colors hover:bg-bg-subtle"
              >
                {body}
              </Link>
            ) : (
              <div className="px-1 py-6">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
