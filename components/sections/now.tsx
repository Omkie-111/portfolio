import { profile } from "@/content/profile";
import { Section } from "@/components/ui";

export function Now() {
  return (
    <Section
      index="01"
      title="Now"
      id="now"
      aside={`${profile.now.company} · since ${profile.now.since}`}
    >
      <ul className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-3">
        {profile.now.lines.map((line, i) => (
          <li key={i} className="bg-bg p-5">
            <span className="font-mono text-2xs tabular-nums text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">{line}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
