"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { TermNode, TerminalMeta } from "@/lib/terminal-fs";
import { OPEN_TERMINAL, isTypingTarget } from "@/lib/overlay-events";
import { applyTheme, type ThemeChoice } from "./theme-toggle";
import { Close } from "./icons";

type Block = {
  id: number;
  kind: "input" | "output" | "error" | "note";
  lines: string[];
};

const HELP: string[] = [
  "COMMANDS",
  "  help                 show this list",
  "  whoami               one-line summary",
  "  neofetch             profile card",
  "  ls [path]            list a directory",
  "  cd <path>            change directory",
  "  pwd                  print working directory",
  "  cat <file>           print a file",
  "  tree                 show the whole tree",
  "  skills               capabilities by depth",
  "  resume               open the résumé page",
  "  contact              jump to the contact form",
  "  open <target>        github · linkedin · email · resume · <path>",
  "  theme [name]         system · light · dark",
  "  history              commands this session",
  "  clear                clear the screen",
  "  exit                 close the terminal",
  "",
  "Tab completes paths and commands. ↑ ↓ walk history.",
];

const COMMAND_NAMES = [
  "help",
  "whoami",
  "neofetch",
  "ls",
  "cd",
  "pwd",
  "cat",
  "tree",
  "skills",
  "resume",
  "contact",
  "open",
  "theme",
  "history",
  "clear",
  "exit",
];

// --- filesystem helpers ----------------------------------------------------

function findNode(root: TermNode, segments: string[]): TermNode | null {
  let current: TermNode = root;
  for (const segment of segments) {
    if (current.kind !== "dir") return null;
    const next = current.children.find((child) => child.name === segment);
    if (!next) return null;
    current = next;
  }
  return current;
}

/** Resolve an argument against the cwd, handling `/`, `~`, `.` and `..`. */
function resolvePath(cwd: string[], arg: string | undefined): string[] {
  if (!arg || arg === "~" || arg === "/") return [];

  const absolute = arg.startsWith("/") || arg.startsWith("~/");
  const cleaned = arg.replace(/^~\//, "").replace(/^\//, "");
  const segments = absolute ? [] : [...cwd];

  for (const part of cleaned.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") segments.pop();
    else segments.push(part);
  }
  return segments;
}

function formatPath(segments: string[]) {
  return segments.length === 0 ? "~" : `~/${segments.join("/")}`;
}

function listing(node: TermNode): string[] {
  if (node.kind !== "dir") return [node.name];
  if (node.children.length === 0) return ["(empty)"];
  return node.children.map((child) =>
    child.kind === "dir" ? `${child.name}/` : child.name,
  );
}

function treeLines(node: TermNode, prefix = "", isLast = true): string[] {
  const out: string[] = [];
  const connector = prefix === "" ? "" : isLast ? "└── " : "├── ";
  const label = node.kind === "dir" ? `${node.name}${node.name === "/" ? "" : "/"}` : node.name;
  out.push(`${prefix}${connector}${label}`);

  if (node.kind === "dir") {
    const childPrefix = prefix === "" ? "" : prefix + (isLast ? "    " : "│   ");
    node.children.forEach((child, i) => {
      out.push(
        ...treeLines(child, childPrefix, i === node.children.length - 1),
      );
    });
  }
  return out;
}

// --- component -------------------------------------------------------------

export function Terminal({
  root,
  meta,
}: {
  root: TermNode;
  meta: TerminalMeta;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cwd, setCwd] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const blockId = useRef(0);
  /** Focus is returned here on close, so keyboard users aren't dropped. */
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const banner = useMemo(
    () => [
      `${meta.name} — ${meta.role}`,
      `${meta.location}`,
      "",
      "Type `help` for commands, `exit` to close.",
    ],
    [meta],
  );

  const push = useCallback((kind: Block["kind"], lines: string[]) => {
    setBlocks((prev) => [...prev, { id: blockId.current++, kind, lines }]);
  }, []);

  // --- open / close --------------------------------------------------------

  const close = useCallback(() => {
    setOpen(false);
    restoreFocusRef.current?.focus();
    restoreFocusRef.current = null;
  }, []);

  const show = useCallback(() => {
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "~" &&
        !isTypingTarget(event.target) &&
        !event.metaKey &&
        !event.ctrlKey
      ) {
        event.preventDefault();
        show();
      }
    };
    const onRequest = () => show();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_TERMINAL, onRequest);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_TERMINAL, onRequest);
    };
  }, [show]);

  // Seed the banner on first open and focus the prompt.
  useEffect(() => {
    if (!open) return;
    if (blocks.length === 0) push("note", banner);
    inputRef.current?.focus();
  }, [open, blocks.length, banner, push]);

  // Keep the newest output in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [blocks, open]);

  // Prevent the page behind from scrolling while the overlay is up.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // --- command execution ---------------------------------------------------

  const navigate = useCallback(
    (href: string) => {
      close();
      if (/^https?:\/\//.test(href)) {
        window.open(href, "_blank", "noopener,noreferrer");
      } else {
        router.push(href);
      }
    },
    [close, router],
  );

  const run = useCallback(
    (raw: string) => {
      const line = raw.trim();
      push("input", [`${formatPath(cwd)} $ ${line}`]);

      if (line === "") return;

      setHistory((prev) => [...prev, line]);
      setHistoryIndex(null);

      const [command, ...args] = line.split(/\s+/);
      const arg = args[0];

      switch (command) {
        case "help":
          push("output", HELP);
          break;

        case "whoami":
          push("output", [
            `${meta.name} — ${meta.role} at ${meta.facts[1].replace(/^now\s+/, "")}.`,
          ]);
          break;

        case "neofetch":
          push("output", meta.facts);
          break;

        case "pwd":
          push("output", [formatPath(cwd)]);
          break;

        case "ls": {
          const target = resolvePath(cwd, arg);
          const node = findNode(root, target);
          if (!node) push("error", [`ls: ${arg}: no such file or directory`]);
          else push("output", listing(node));
          break;
        }

        case "cd": {
          if (!arg || arg === "~" || arg === "/") {
            setCwd([]);
            break;
          }
          const target = resolvePath(cwd, arg);
          const node = findNode(root, target);
          if (!node) push("error", [`cd: ${arg}: no such file or directory`]);
          else if (node.kind !== "dir") push("error", [`cd: ${arg}: not a directory`]);
          else setCwd(target);
          break;
        }

        case "cat": {
          if (!arg) {
            push("error", ["cat: missing operand"]);
            break;
          }
          const node = findNode(root, resolvePath(cwd, arg));
          if (!node) push("error", [`cat: ${arg}: no such file or directory`]);
          else if (node.kind === "dir")
            push("error", [`cat: ${arg}: is a directory`]);
          else push("output", node.lines);
          break;
        }

        case "tree":
          push("output", treeLines(findNode(root, cwd) ?? root));
          break;

        case "skills": {
          const node = findNode(root, ["skills.txt"]);
          push("output", node && node.kind === "file" ? node.lines : []);
          break;
        }

        case "resume":
          push("note", ["Opening /resume…"]);
          navigate("/resume");
          break;

        case "contact":
          push("note", ["Opening the contact form…"]);
          navigate("/#contact");
          break;

        case "open": {
          if (!arg) {
            push("error", [
              "open: missing target (github · linkedin · email · resume · <path>)",
            ]);
            break;
          }
          const shortcuts: Record<string, string> = {
            github: meta.links.github,
            linkedin: meta.links.linkedin,
            email: `mailto:${meta.email}`,
            resume: "/resume",
            ...(meta.resumePdf ? { pdf: meta.links.resume } : {}),
            home: "/",
            work: "/work",
            writing: "/writing",
          };
          if (shortcuts[arg]) {
            push("note", [`Opening ${arg}…`]);
            navigate(shortcuts[arg]);
            break;
          }
          const node = findNode(root, resolvePath(cwd, arg));
          if (node?.kind === "file" && node.href) {
            push("note", [`Opening ${node.href}…`]);
            navigate(node.href);
          } else if (node) {
            push("error", [`open: ${arg}: nothing to open — try \`cat ${arg}\``]);
          } else {
            push("error", [`open: ${arg}: unknown target`]);
          }
          break;
        }

        case "theme": {
          const choices: ThemeChoice[] = ["system", "light", "dark"];
          if (!arg) {
            push("output", [`usage: theme <${choices.join(" | ")}>`]);
            break;
          }
          if (!choices.includes(arg as ThemeChoice)) {
            push("error", [`theme: ${arg}: expected ${choices.join(", ")}`]);
            break;
          }
          applyTheme(arg as ThemeChoice);
          push("note", [`Theme set to ${arg}.`]);
          break;
        }

        case "history":
          push(
            "output",
            history.length === 0
              ? ["(empty)"]
              : history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`),
          );
          break;

        case "clear":
          setBlocks([]);
          break;

        case "exit":
        case "quit":
        case "q":
          close();
          break;

        default:
          push("error", [
            `${command}: command not found. Type \`help\` for the list.`,
          ]);
      }
    },
    [close, cwd, history, meta, navigate, push, root],
  );

  // --- key handling --------------------------------------------------------

  const complete = useCallback(() => {
    const parts = value.split(/\s+/);

    // Completing the command itself.
    if (parts.length <= 1) {
      const matches = COMMAND_NAMES.filter((c) => c.startsWith(parts[0] ?? ""));
      if (matches.length === 1) setValue(`${matches[0]} `);
      else if (matches.length > 1) push("output", [matches.join("  ")]);
      return;
    }

    // Completing a path argument.
    const partial = parts[parts.length - 1];
    const slash = partial.lastIndexOf("/");
    const dirPart = slash === -1 ? "" : partial.slice(0, slash + 1);
    const namePart = slash === -1 ? partial : partial.slice(slash + 1);

    const parent = findNode(root, resolvePath(cwd, dirPart || "."));
    if (!parent || parent.kind !== "dir") return;

    const matches = parent.children.filter((c) => c.name.startsWith(namePart));
    if (matches.length === 1) {
      const match = matches[0];
      const completed = `${dirPart}${match.name}${match.kind === "dir" ? "/" : ""}`;
      setValue([...parts.slice(0, -1), completed].join(" "));
    } else if (matches.length > 1) {
      push(
        "output",
        [matches.map((m) => (m.kind === "dir" ? `${m.name}/` : m.name)).join("  ")],
      );
    }
  }, [cwd, push, root, value]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      run(value);
      setValue("");
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      complete();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    // Ctrl+C clears the current line; Ctrl+L clears the screen — as in a shell.
    if (event.ctrlKey && event.key === "c") {
      event.preventDefault();
      push("input", [`${formatPath(cwd)} $ ${value}^C`]);
      setValue("");
      return;
    }
    if (event.ctrlKey && event.key === "l") {
      event.preventDefault();
      setBlocks([]);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next]);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setValue("");
      } else {
        setHistoryIndex(next);
        setValue(history[next]);
      }
    }
  };

  if (!open) return null;

  const prompt = `${meta.user}@${meta.host}:${formatPath(cwd)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close terminal"
        tabIndex={-1}
        onClick={close}
        className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px] animate-fade"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive terminal"
        className="relative z-10 flex h-[85vh] w-full flex-col overflow-hidden border border-rule-strong bg-surface shadow-2xl animate-rise sm:h-[32rem] sm:w-[min(46rem,calc(100vw-3rem))] sm:rounded-md"
      >
        {/* title bar */}
        <div className="flex shrink-0 items-center gap-2 border-b border-rule bg-bg-subtle px-3 py-2">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-rule-strong" />
            <span className="size-2.5 rounded-full bg-rule-strong" />
            <span className="size-2.5 rounded-full bg-accent" />
          </span>
          <span className="ml-1 truncate font-mono text-2xs text-fg-subtle">
            {prompt}
          </span>
          <button
            type="button"
            onClick={close}
            className="ml-auto grid size-6 place-items-center rounded-sm text-fg-subtle transition-colors hover:bg-rule hover:text-fg"
            aria-label="Close terminal"
          >
            <Close className="size-3.5" />
          </button>
        </div>

        {/* scrollback */}
        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 font-mono text-xs leading-relaxed sm:text-[0.8125rem]"
        >
          {blocks.map((block) => (
            <pre
              key={block.id}
              className={[
                "whitespace-pre-wrap break-words",
                block.kind === "input"
                  ? "text-fg"
                  : block.kind === "error"
                    ? "text-fg-muted"
                    : block.kind === "note"
                      ? "text-accent"
                      : "text-fg-muted",
              ].join(" ")}
            >
              {block.lines.join("\n")}
            </pre>
          ))}

          {/* prompt row */}
          <div className="flex items-baseline gap-2">
            <label htmlFor="terminal-input" className="shrink-0 text-accent">
              {formatPath(cwd)} $
            </label>
            <input
              id="terminal-input"
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              className="min-w-0 flex-1 bg-transparent text-fg caret-accent outline-none"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Terminal command"
              // The overlay is modal and Tab is consumed for completion, so
              // focus cannot escape while it is open.
            />
          </div>
        </div>

        {/* status bar */}
        <div className="flex shrink-0 items-center gap-3 border-t border-rule bg-bg-subtle px-3 py-1.5 font-mono text-2xs text-fg-subtle">
          <span className="text-accent">●</span>
          <span>{meta.location.toLowerCase()}</span>
          <span className="hidden sm:inline">tab completes</span>
          <span className="ml-auto">esc closes</span>
        </div>
      </div>

      {/* Screen readers get the latest output without needing to browse back. */}
      <div aria-live="polite" aria-atomic="false" className="sr-only">
        {blocks.length > 0 ? blocks[blocks.length - 1].lines.join(" ") : ""}
      </div>
    </div>
  );
}
