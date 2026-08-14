"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-9 items-center rounded-sm border border-rule-strong px-3.5 font-mono text-xs text-fg transition-colors hover:bg-bg-subtle"
    >
      Print
    </button>
  );
}
