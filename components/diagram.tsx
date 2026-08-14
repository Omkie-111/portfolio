import type { ReactNode } from "react";

/**
 * Diagram primitives for case studies.
 *
 * Built from flex/grid boxes and hairlines rather than hand-positioned SVG:
 * they reflow at every viewport width, inherit the theme tokens automatically,
 * and stay readable when a reader zooms. Each accepts plain data so a diagram
 * is described in the MDX rather than drawn.
 */

export function Figure({
  caption,
  children,
}: {
  caption: string;
  children: ReactNode;
}) {
  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-sm border border-rule bg-bg-subtle p-4 sm:p-5">
        {children}
      </div>
      <figcaption className="mt-2.5 font-mono text-2xs leading-relaxed text-fg-subtle">
        {caption}
      </figcaption>
    </figure>
  );
}

export type Stage = {
  label: string;
  detail?: string;
  /** Right-aligned annotation, e.g. a latency budget or memory figure. */
  note?: string;
  /** Draws the box with the accent border — use for the critical stage. */
  accent?: boolean;
};

/**
 * A linear pipeline. Stacks vertically on small screens with downward
 * connectors, and runs horizontally from `sm` up.
 */
export function Pipeline({
  stages,
  caption,
}: {
  stages: Stage[];
  caption: string;
}) {
  return (
    <Figure caption={caption}>
      <ol className="flex flex-col gap-0 sm:flex-row sm:items-stretch sm:gap-0">
        {stages.map((stage, i) => (
          <li
            key={stage.label}
            className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-stretch"
          >
            <div
              className={`flex-1 rounded-sm border bg-bg p-3 ${
                stage.accent ? "border-accent/50" : "border-rule"
              }`}
            >
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xs tabular-nums text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-2xs font-medium leading-snug text-fg">
                  {stage.label}
                </span>
              </div>
              {stage.detail ? (
                <p className="mt-1.5 text-2xs leading-relaxed text-fg-muted">
                  {stage.detail}
                </p>
              ) : null}
              {stage.note ? (
                <p className="mt-1.5 font-mono text-2xs tabular-nums text-fg-subtle">
                  {stage.note}
                </p>
              ) : null}
            </div>

            {i < stages.length - 1 ? (
              <Connector />
            ) : null}
          </li>
        ))}
      </ol>
    </Figure>
  );
}

/** Down-arrow on mobile, right-arrow from `sm` up. */
function Connector() {
  return (
    <span
      className="grid shrink-0 place-items-center py-1.5 sm:px-1.5 sm:py-0"
      aria-hidden="true"
    >
      <span className="font-mono text-2xs text-fg-subtle sm:hidden">↓</span>
      <span className="hidden font-mono text-2xs text-fg-subtle sm:inline">→</span>
    </span>
  );
}

/**
 * A fan-out: one input, several parallel paths, optional single output.
 * Used for the two-tier grading engine and similar branch-then-merge shapes.
 */
export function Branch({
  input,
  paths,
  output,
  caption,
}: {
  input: Stage;
  paths: Stage[];
  output?: Stage;
  caption: string;
}) {
  return (
    <Figure caption={caption}>
      <div className="space-y-2">
        <Box stage={input} />

        <div className="grid place-items-center font-mono text-2xs text-fg-subtle" aria-hidden="true">
          ↓
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {paths.map((path, i) => (
            <div key={path.label} className="flex flex-col">
              <span className="mb-1.5 font-mono text-2xs tabular-nums text-fg-subtle">
                tier {i + 1}
              </span>
              <Box stage={path} className="h-full" />
            </div>
          ))}
        </div>

        {output ? (
          <>
            <div className="grid place-items-center font-mono text-2xs text-fg-subtle" aria-hidden="true">
              ↓
            </div>
            <Box stage={output} />
          </>
        ) : null}
      </div>
    </Figure>
  );
}

function Box({
  stage,
  className = "",
}: {
  stage: Stage;
  className?: string;
}) {
  return (
    <div
      className={`rounded-sm border bg-bg p-3 ${
        stage.accent ? "border-accent/50" : "border-rule"
      } ${className}`}
    >
      <p className="font-mono text-2xs font-medium text-fg">{stage.label}</p>
      {stage.detail ? (
        <p className="mt-1.5 text-2xs leading-relaxed text-fg-muted">
          {stage.detail}
        </p>
      ) : null}
      {stage.note ? (
        <p className="mt-1.5 font-mono text-2xs tabular-nums text-fg-subtle">
          {stage.note}
        </p>
      ) : null}
    </div>
  );
}

/**
 * A latency or memory budget: proportional segments that sum to a stated
 * total, so the reader can see where the time actually goes.
 */
export function Budget({
  total,
  segments,
  caption,
}: {
  total: string;
  segments: { label: string; ms: number }[];
  caption: string;
}) {
  const sum = segments.reduce((acc, s) => acc + s.ms, 0) || 1;

  return (
    <Figure caption={caption}>
      <p className="mb-2.5 flex items-baseline gap-2">
        <span className="font-mono text-2xs uppercase tracking-[0.08em] text-fg-subtle">
          budget
        </span>
        <span className="font-mono text-sm tabular-nums text-fg">{total}</span>
      </p>

      <div className="flex h-6 w-full overflow-hidden rounded-sm border border-rule">
        {segments.map((segment, i) => (
          <div
            key={segment.label}
            style={{ width: `${(segment.ms / sum) * 100}%` }}
            className={`grid place-items-center border-r border-rule last:border-r-0 ${
              i % 2 === 0 ? "bg-accent/25" : "bg-accent/12"
            }`}
            title={`${segment.label} — ${segment.ms}ms`}
          >
            <span className="truncate px-1 font-mono text-2xs tabular-nums text-fg">
              {segment.ms}
            </span>
          </div>
        ))}
      </div>

      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
        {segments.map((segment) => (
          <li
            key={segment.label}
            className="font-mono text-2xs tabular-nums text-fg-subtle"
          >
            <span className="text-fg-muted">{segment.label}</span> {segment.ms}ms
          </li>
        ))}
      </ul>
    </Figure>
  );
}

/** Callout for a tradeoff or a caveat worth pulling out of the prose. */
export function Note({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <aside className="my-7 rounded-sm border-l-2 border-accent bg-bg-subtle p-4">
      <p className="font-mono text-2xs uppercase tracking-[0.08em] text-accent">
        {title}
      </p>
      <div className="mt-2 text-sm leading-relaxed text-fg-muted [&>*+*]:mt-2">
        {children}
      </div>
    </aside>
  );
}

/** Key/value result strip shown near the top or bottom of a case study. */
export function Results({
  items,
}: {
  items: { value: string; label: string }[];
}) {
  return (
    <dl className="my-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-rule py-5 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="font-mono text-lg tabular-nums tracking-tight text-fg">
            {item.value}
          </dt>
          <dd className="mt-1 font-mono text-2xs leading-snug text-fg-subtle">
            {item.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}
