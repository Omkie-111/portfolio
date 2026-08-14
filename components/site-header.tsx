import Link from "next/link";
import { profile } from "@/content/profile";
import { nav } from "@/lib/site";
import { PaletteButton, TerminalButton } from "./overlay-triggers";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-rule bg-bg/85 backdrop-blur-md"
      data-print="hide"
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-5 sm:gap-4 sm:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-baseline gap-1.5 font-mono text-sm text-fg transition-colors sm:gap-2"
        >
          <span className="text-accent">~/</span>
          {/* The full wordmark plus nav plus controls doesn't fit at 360px, so
              the handle shortens rather than pushing the row into overflow. */}
          <span className="font-medium tracking-tight sm:hidden">om</span>
          <span className="hidden font-medium tracking-tight sm:inline">
            {profile.name.toLowerCase().replace(" ", "-")}
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto min-w-0">
          <ul className="flex items-center gap-0.5 sm:gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-sm px-2 py-1.5 font-mono text-xs text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg sm:px-2.5"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 border-l border-rule pl-2 sm:gap-1 sm:pl-3">
          <PaletteButton />
          <TerminalButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
