# Portfolio — Om Pachauli

Next.js 16 · TypeScript · Tailwind v4. Deployed on Vercel.

## Why it's built this way

The previous setup had the résumé, the portfolio site, and the GitHub profile
README maintained by hand, independently. They drifted: the same Darwix role had
three different titles, four metrics appeared on GitHub and nowhere else, one
cited a model that does not exist (`GPT-4.2`), and the portfolio linked to
`your-portfolio-link.com`.

So facts live in exactly one place — `content/` — and everything else is derived
from it:

```
content/profile.ts ──┬──> pages, /resume, OG images, JSON-LD
content/experience.ts├──> ⌘K palette index
content/projects.ts  ├──> terminal virtual filesystem
                     └──> github-profile/README.md  (generated)
```

Two guards keep it that way:

- **`npm run check`** (runs automatically before every build) asserts metric
  references resolve, case studies and projects agree in both directions,
  frontmatter parses, résumé-exact job titles and dates are intact, and that no
  retired claim has reappeared.
- **`npm run gen:readme`** regenerates the GitHub profile README. Nobody edits
  that file by hand, so it cannot drift again.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on :3000 |
| `npm run build` | Production build (runs `check` first via `prebuild`) |
| `npm run check` | Content integrity check — fails the build on drift |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run snapshot:github` | Refresh `content/github-snapshot.json` (the offline fallback) |
| `npm run gen:readme` | Regenerate `../github-profile/README.md` |

Scripts under `scripts/` are `.mts` and run directly on Node 22+ — no build step,
no ts-node.

## Editing content

Almost everything is a one-file edit:

- **A number changed** → `content/profile.ts` → `metrics`. It updates the hero,
  the project rows, the case studies, the terminal, and the README at once.
- **New job / new bullet** → `content/experience.ts`. Titles and dates must match
  the résumé exactly; `npm run check` enforces the three known roles.
- **New project** → `content/projects.ts`. Set `caseStudy: true` only alongside a
  `content/case-studies/<slug>.mdx` file — the check enforces both directions.
- **New post** → drop an `.mdx` file in `content/writing/`. `draft: true` hides it
  in production but keeps it visible in dev.

### Writing MDX

Case studies and posts can use these components without importing anything:

`<Pipeline stages={[…]} caption="…" />` · `<Branch input paths output caption />` ·
`<Budget total segments caption />` · `<Results items={[…]} />` ·
`<Note title="…">…</Note>` · `<Figure caption="…">…</Figure>`

They're flex/grid based, not SVG, so they reflow on mobile and follow the theme.

## Design system

All colour, type, and spacing live as tokens in `app/globals.css` under
`@theme`. Components use semantic utilities (`bg-bg`, `text-fg-muted`,
`border-rule`, `text-accent`) and **never** a raw colour or a `dark:` variant —
so theming happens in one place and there's no second palette to keep in sync.

The accent is a single token: change `--accent` in the three theme blocks to
re-skin the site.

Three theme states are supported: explicit light, explicit dark, and system
(nothing stamped on `<html>`, following `prefers-color-scheme`).

## Interaction

- **⌘K / Ctrl K** (or `/`) — command palette, indexed from `content/`.
- **`~`** — terminal overlay with a virtual filesystem built from the same
  content. `help` lists the commands; Tab completes, ↑ ↓ walk history.

Both are mounted once in the root layout via `components/overlays.tsx`, which
computes their data on the server and passes plain props — so zod and the content
modules stay out of the client bundle.

## Environment

See `.env.example`. Every variable is optional; the notable degradations:

- No `RESEND_API_KEY` → the contact form hands off to the visitor's mail client
  instead of posting. Nothing 500s.
- No `GITHUB_TOKEN` → repos still load; the contribution calendar is omitted
  (it's GraphQL-only, which requires auth).
- GitHub API unreachable at build → `content/github-snapshot.json` renders
  instead, so the section is never empty.
- No `public/om-pachauli-resume.pdf` → download buttons collapse and the
  résumé CTA points at `/resume`, which is printable. See below.

## Adding the résumé PDF

Drop the current PDF at:

```
public/om-pachauli-resume.pdf
```

`lib/resume.ts` checks for it at build time; the download buttons and the palette
entry appear automatically once it's there. Until then nothing links to a missing
file.

## Deploying

1. `npm run build` locally — it must pass, including `check`.
2. Push, import into Vercel.
3. Set `NEXT_PUBLIC_SITE_URL` to the production domain, plus `RESEND_API_KEY` and
   `GITHUB_TOKEN` if using them.
4. Re-run `npm run gen:readme` with `NEXT_PUBLIC_SITE_URL` set so the GitHub
   README links point at the real domain, then publish it — see
   `../github-profile/PUBLISHING.md`.
