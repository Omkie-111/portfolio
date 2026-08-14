import { profile } from "@/content/profile";
import { DEPTH_LABEL, type Depth } from "@/content/schema";
import { Section } from "@/components/ui";

/**
 * Capabilities grouped by area, each tagged with how deeply it's actually
 * known.
 *
 * This replaces the previous portfolio's percentage bars — invented figures
 * like `Python 90%` that reviewers read as a red flag. "Built / used /
 * familiar" carries more information and is defensible in an interview.
 */

const DEPTH_STYLE: Record<Depth, string> = {
  built: "text-fg border-accent/45 bg-accent-muted",
  used: "text-fg-muted border-rule",
  familiar: "text-fg-subtle border-rule border-dashed",
};

const LEGEND: Depth[] = ["built", "used", "familiar"];

export function Capabilities() {
  return (
    <Section index="03" title="Capabilities" id="capabilities">
      {/* Legend first — the tags mean nothing without it. */}
      <ul className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-2">
        {LEGEND.map((depth) => (
          <li key={depth} className="flex items-center gap-2">
            <span
              className={`inline-block size-2.5 rounded-sm border ${DEPTH_STYLE[depth]}`}
              aria-hidden="true"
            />
            <span className="font-mono text-2xs text-fg-subtle">
              {DEPTH_LABEL[depth]}
            </span>
          </li>
        ))}
      </ul>

      <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
        {profile.capabilities.map((group) => (
          <section key={group.index} aria-labelledby={`cap-${group.index}`}>
            <h3
              id={`cap-${group.index}`}
              className="flex items-baseline gap-2.5 border-b border-rule pb-2"
            >
              <span className="font-mono text-2xs tabular-nums text-accent">
                {group.index}
              </span>
              <span className="font-mono text-2xs font-medium uppercase tracking-[0.08em] text-fg">
                {group.title}
              </span>
            </h3>

            <ul className="mt-3 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li key={item.name}>
                  <span
                    className={`inline-flex items-center rounded-sm border px-2 py-1 font-mono text-2xs ${DEPTH_STYLE[item.depth]}`}
                    title={DEPTH_LABEL[item.depth]}
                  >
                    {item.name}
                    <span className="sr-only"> — {DEPTH_LABEL[item.depth]}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Section>
  );
}
