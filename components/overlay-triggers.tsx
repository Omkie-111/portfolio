"use client";

import { useSyncExternalStore } from "react";
import { openPalette, openTerminal } from "@/lib/overlay-events";
import { Search, TerminalIcon } from "./icons";

/**
 * Renders ⌘K on Apple platforms and Ctrl K elsewhere.
 *
 * The platform never changes mid-session, so this is a one-shot read of a
 * browser API rather than state. `useSyncExternalStore` with a no-op subscribe
 * is the documented way to do that without a hydration mismatch: the server
 * snapshot renders "Ctrl", and the real value is read once after hydration.
 */
const neverChanges = () => () => {};

function useModifierLabel(): string {
  return useSyncExternalStore(
    neverChanges,
    () =>
      /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)
        ? "⌘"
        : "Ctrl",
    () => "Ctrl",
  );
}

export function PaletteButton() {
  const mod = useModifierLabel();
  return (
    <button
      type="button"
      onClick={openPalette}
      className="group flex h-8 items-center gap-2 rounded-sm border border-rule px-2.5 text-fg-muted transition-colors hover:border-rule-strong hover:text-fg"
      aria-label="Open command palette"
    >
      <Search className="size-3.5" />
      <kbd className="hidden font-mono text-2xs tracking-wider sm:inline">
        {mod}K
      </kbd>
    </button>
  );
}

export function TerminalButton() {
  return (
    <button
      type="button"
      onClick={openTerminal}
      className="hidden size-8 place-items-center rounded-sm text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg sm:grid"
      aria-label="Open terminal"
      title="Open terminal (~)"
    >
      <TerminalIcon className="size-4" />
    </button>
  );
}

/** Inline text link used in the hero to advertise the terminal. */
export function TerminalHint() {
  return (
    <button
      type="button"
      onClick={openTerminal}
      className="font-mono text-fg-subtle underline decoration-rule-strong decoration-dotted underline-offset-4 transition-colors hover:text-accent"
    >
      press ~ for a shell
    </button>
  );
}
