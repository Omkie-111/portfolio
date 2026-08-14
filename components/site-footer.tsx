import Link from "next/link";
import { profile } from "@/content/profile";
import { Github, Linkedin, Mail } from "./icons";

const social = [
  { label: "GitHub", href: profile.links.github, Icon: Github },
  { label: "LinkedIn", href: profile.links.linkedin, Icon: Linkedin },
  { label: "Email", href: `mailto:${profile.email}`, Icon: Mail },
];

export function SiteFooter() {
  return (
    <footer
      className="mt-24 border-t border-rule"
      data-print="hide"
    >
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-fg-muted">
              {profile.name} · {profile.location}
            </p>
            <p className="mt-1.5 font-mono text-2xs text-fg-subtle">
              Open to AI/ML engineering roles.
            </p>
          </div>

          <ul className="flex items-center gap-1">
            {social.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noreferrer noopener"
                  className="grid size-9 place-items-center rounded-sm text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg"
                  aria-label={label}
                  title={label}
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-5 font-mono text-2xs text-fg-subtle">
          <span>© {new Date().getFullYear()}</span>
          <Link href="/work" className="transition-colors hover:text-fg">
            work
          </Link>
          <Link href="/writing" className="transition-colors hover:text-fg">
            writing
          </Link>
          <Link href="/resume" className="transition-colors hover:text-fg">
            resume
          </Link>
          <a
            href="/writing/rss.xml"
            className="transition-colors hover:text-fg"
          >
            rss
          </a>
          <span className="ml-auto">Next.js · TypeScript · Tailwind</span>
        </div>
      </div>
    </footer>
  );
}
