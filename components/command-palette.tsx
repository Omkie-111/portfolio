"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  OPEN_PALETTE,
  isTypingTarget,
  openTerminal,
} from "@/lib/overlay-events";
import type { NavEntry } from "@/lib/nav-index";
import { applyTheme, THEME_STORAGE_KEY } from "./theme-toggle";
import { ArrowUpRight, Check } from "./icons";

const GROUP_ORDER: NavEntry["group"][] = [
  "Pages",
  "Work",
  "Writing",
  "Elsewhere",
  "Actions",
];

export function CommandPalette({
  entries,
  email,
}: {
  entries: NavEntry[];
  /** Passed in rather than imported so the content modules (and zod) stay off
   *  the client bundle. */
  email: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  /**
   * Single entry point for open/close. Clearing the query here — rather than in
   * an effect watching `open` — means the palette never reopens mid-search and
   * there is no cascading render.
   */
  const setPaletteOpen = useCallback((next: boolean) => {
    if (next) setSearch("");
    setOpen(next);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setPaletteOpen(!open);
        return;
      }
      // "/" is a familiar search shortcut, but only when not already typing.
      if (event.key === "/" && !isTypingTarget(event.target)) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };

    const onOpenRequest = () => setPaletteOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_PALETTE, onOpenRequest);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_PALETTE, onOpenRequest);
    };
    // `open` is a dependency so the ⌘K toggle sees the current state; the
    // listener is cheap to re-register.
  }, [open, setPaletteOpen]);

  const runAction = useCallback(
    async (entry: NavEntry) => {
      switch (entry.action) {
        case "copy-email":
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            // Clipboard can be blocked by permissions; fall back to the mail
            // client so the intent still completes.
            window.location.href = `mailto:${email}`;
          }
          break;
        case "open-terminal":
          openTerminal();
          break;
        case "cycle-theme": {
          const stored = localStorage.getItem(THEME_STORAGE_KEY);
          const next =
            stored === "light" ? "dark" : stored === "dark" ? "system" : "light";
          applyTheme(next);
          break;
        }
        case "print":
          if (window.location.pathname !== "/resume") {
            router.push("/resume");
          } else {
            window.print();
          }
          break;
      }
    },
    [email, router],
  );

  const select = useCallback(
    (entry: NavEntry) => {
      setPaletteOpen(false);

      if (entry.action) {
        void runAction(entry);
        return;
      }
      if (!entry.href) return;

      if (entry.external) {
        window.open(entry.href, "_blank", "noopener,noreferrer");
      } else {
        router.push(entry.href);
      }
    },
    [router, runAction, setPaletteOpen],
  );

  return (
    <>
      <Command.Dialog
        open={open}
        onOpenChange={setPaletteOpen}
        label="Command palette"
        // cmdk renders its own overlay element; style it as the scrim.
        overlayClassName="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] animate-fade"
        contentClassName="fixed left-1/2 top-[12vh] z-50 w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-md border border-rule-strong bg-surface shadow-2xl animate-rise"
        shouldFilter
        loop
      >
        <div className="flex items-center gap-3 border-b border-rule px-4">
          <span className="font-mono text-sm text-accent" aria-hidden="true">
            ›
          </span>
          <Command.Input
            value={search}
            onValueChange={setSearch}
            placeholder="Search projects, writing, actions…"
            className="h-12 w-full bg-transparent font-mono text-sm text-fg outline-none placeholder:text-fg-subtle"
          />
        </div>

        <Command.List className="max-h-[min(24rem,60vh)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-8 text-center font-mono text-xs text-fg-subtle">
            No matches for “{search}”.
          </Command.Empty>

          {GROUP_ORDER.map((group) => {
            const items = entries.filter((e) => e.group === group);
            if (items.length === 0) return null;

            return (
              <Command.Group
                key={group}
                heading={group}
                className="mb-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-fg-subtle"
              >
                {items.map((entry) => (
                  <Command.Item
                    key={entry.id}
                    value={`${entry.title} ${entry.subtitle ?? ""} ${entry.keywords.join(" ")}`}
                    onSelect={() => select(entry)}
                    className="flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2 text-sm text-fg-muted data-[selected=true]:bg-accent-muted data-[selected=true]:text-fg"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-fg">
                        {entry.title}
                      </span>
                      {entry.subtitle ? (
                        <span className="mt-0.5 block truncate font-mono text-2xs text-fg-subtle">
                          {entry.subtitle}
                        </span>
                      ) : null}
                    </span>
                    {entry.id === "action-copy-email" && copied ? (
                      <Check className="size-3.5 shrink-0 text-accent" />
                    ) : entry.external ? (
                      <ArrowUpRight className="size-3.5 shrink-0 text-fg-subtle" />
                    ) : null}
                  </Command.Item>
                ))}
              </Command.Group>
            );
          })}
        </Command.List>

        <div className="flex items-center gap-4 border-t border-rule bg-bg-subtle px-4 py-2 font-mono text-2xs text-fg-subtle">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
          <span className="ml-auto hidden sm:inline">~ shell</span>
        </div>
      </Command.Dialog>

      {/* Announce the copy result outside the dialog so it is read after close. */}
      <span aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </>
  );
}
