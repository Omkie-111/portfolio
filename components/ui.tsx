import type { ReactNode } from "react";

/** Page gutter. Every section aligns to this measure. */
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-5xl px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Section heading: mono index, uppercase title, hairline rule running to the
 * edge. A rule rather than a boxed card — the layout is built from lines.
 */
export function SectionHeading({
  index,
  title,
  id,
  aside,
}: {
  index: string;
  title: string;
  id?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-2xs tabular-nums text-accent">{index}</span>
      <h2
        id={id}
        className="font-mono text-2xs font-medium uppercase tracking-[0.1em] text-fg"
      >
        {title}
      </h2>
      <span className="h-px min-w-6 flex-1 bg-rule" aria-hidden="true" />
      {aside ? (
        <span className="font-mono text-2xs text-fg-subtle">{aside}</span>
      ) : null}
    </div>
  );
}

export function Section({
  index,
  title,
  id,
  aside,
  children,
  className = "",
}: {
  index: string;
  title: string;
  id?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className={`scroll-mt-24 py-14 sm:py-16 ${className}`}
    >
      <Container>
        <SectionHeading
          index={index}
          title={title}
          id={id ? `${id}-heading` : undefined}
          aside={aside}
        />
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  );
}

/** Small mono tag used for stack chips. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-rule px-1.5 py-0.5 font-mono text-2xs text-fg-subtle">
      {children}
    </span>
  );
}

/** Live status dot. */
export function StatusDot({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative grid size-2 place-items-center" aria-hidden="true">
        <span className="absolute size-2 rounded-full bg-accent/35" />
        <span className="size-1 rounded-full bg-accent" />
      </span>
      <span>{label}</span>
    </span>
  );
}
