"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "./icons";

export type ThemeChoice = "system" | "light" | "dark";

const ORDER: ThemeChoice[] = ["system", "light", "dark"];
export const THEME_STORAGE_KEY = "theme";
const THEME_EVENT = "themechange";

const META: Record<ThemeChoice, { Icon: typeof Sun; label: string }> = {
  system: { Icon: Monitor, label: "System" },
  light: { Icon: Sun, label: "Light" },
  dark: { Icon: Moon, label: "Dark" },
};

/** Stamp the choice onto <html> and persist it. Absent attribute = system. */
export function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "system") {
    root.removeAttribute("data-theme");
    localStorage.removeItem(THEME_STORAGE_KEY);
  } else {
    root.setAttribute("data-theme", choice);
    localStorage.setItem(THEME_STORAGE_KEY, choice);
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * The theme lives in localStorage and on the <html> element — an external
 * store, not React state. `useSyncExternalStore` is the right primitive for
 * that: it reads `getServerSnapshot` while rendering on the server, then
 * re-reads after hydration, so there is no setState-in-effect and no flash.
 */
function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  // Also follow changes made in another tab.
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): ThemeChoice {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

/** There is no storage on the server; "system" is the correct default. */
function getServerSnapshot(): ThemeChoice {
  return "system";
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function ThemeToggle() {
  const choice = useThemeChoice();
  const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
  const { Icon, label } = META[choice];

  return (
    <button
      type="button"
      onClick={() => applyTheme(next)}
      className="grid size-8 place-items-center rounded-sm text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg"
      aria-label={`Theme: ${label}. Switch to ${META[next].label}.`}
      title={`Theme: ${label}`}
    >
      <Icon className="size-4" />
    </button>
  );
}

/**
 * Blocking script that stamps the stored theme before first paint.
 * Without this the page paints light, then corrects — a visible flash.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;
