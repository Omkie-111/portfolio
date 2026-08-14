import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { Section, Tag } from "@/components/ui";

export function Experience() {
  return (
    <Section index="04" title="Experience" id="experience">
      <div className="border-t border-rule">
        {experience.map((role) => (
          <article
            key={`${role.company}-${role.start}`}
            className="grid gap-4 border-b border-rule py-7 sm:grid-cols-[10rem_1fr] sm:gap-8"
          >
            {/* Left rail: dates and place. */}
            <div className="sm:pt-0.5">
              <p className="font-mono text-2xs tabular-nums text-fg-subtle">
                {role.period}
              </p>
              <p className="mt-1 font-mono text-2xs text-fg-subtle">
                {role.location}
              </p>
              {role.end === "present" ? (
                <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-2xs text-accent">
                  <span className="size-1 rounded-full bg-accent" aria-hidden="true" />
                  current
                </p>
              ) : null}
            </div>

            <div>
              <h3 className="text-[0.9375rem] font-medium tracking-tight text-fg">
                {role.title}
                <span className="text-fg-subtle"> · </span>
                <span className="text-fg-muted">{role.company}</span>
              </h3>

              <ul className="mt-3 space-y-2.5">
                {role.bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="relative pl-4 text-sm leading-relaxed text-fg-muted"
                  >
                    <span
                      className="absolute left-0 top-[0.7em] h-px w-2 bg-accent"
                      aria-hidden="true"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {role.stack.map((tech) => (
                  <Tag key={tech}>{tech}</Tag>
                ))}
              </div>
            </div>
          </article>
        ))}

        {/* Education is short enough to sit inline rather than own a section. */}
        <article className="grid gap-4 border-b border-rule py-7 sm:grid-cols-[10rem_1fr] sm:gap-8">
          <div>
            <p className="font-mono text-2xs tabular-nums text-fg-subtle">
              {profile.education.period}
            </p>
            <p className="mt-1 font-mono text-2xs text-fg-subtle">
              {profile.education.location}
            </p>
          </div>
          <div>
            <h3 className="text-[0.9375rem] font-medium tracking-tight text-fg">
              {profile.education.degree}
            </h3>
            <p className="mt-1 text-sm text-fg-muted">
              {profile.education.institution}
            </p>
          </div>
        </article>
      </div>
    </Section>
  );
}
