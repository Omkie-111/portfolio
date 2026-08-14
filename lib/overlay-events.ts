/**
 * A tiny event bus for the two overlays (command palette, terminal).
 *
 * Using window events instead of React context means the header can stay a
 * server component with only its buttons hydrated, rather than turning the
 * whole shell into a client tree just to open a dialog.
 */

export const OPEN_PALETTE = "overlay:open-palette";
export const OPEN_TERMINAL = "overlay:open-terminal";

export function openPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE));
}

export function openTerminal() {
  window.dispatchEvent(new Event(OPEN_TERMINAL));
}

/** True when focus is somewhere that should swallow single-key shortcuts. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}
