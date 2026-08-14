import { profile } from "@/content/profile";

/**
 * Absolute base URL for canonical links, OG images, sitemap and RSS.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_SITE_URL      — set this to the production domain
 *   2. VERCEL_PROJECT_PRODUCTION_URL — stable production host on Vercel
 *   3. VERCEL_URL                — per-deployment preview host
 *   4. localhost                 — dev
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return stripTrailingSlash(explicit);

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${stripTrailingSlash(prod)}`;

  const preview = process.env.VERCEL_URL;
  if (preview) return `https://${stripTrailingSlash(preview)}`;

  return "http://localhost:3000";
}

function stripTrailingSlash(value: string) {
  return value.replace(/\/+$/, "").replace(/^https?:\/\//, (m) => m);
}

export const siteUrl = getSiteUrl();

export const siteMeta = {
  title: `${profile.name} — ${profile.role}`,
  /** Used as the default meta description and the OG subtitle. */
  description:
    "AI/ML engineer building production LLM systems — agent orchestration, evaluation, and inference optimization.",
} as const;

export const nav = [
  { label: "work", href: "/work" },
  { label: "writing", href: "/writing" },
  { label: "resume", href: "/resume" },
] as const;

/** Schema.org Person + WebSite graph, emitted once in the root layout. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: profile.name,
        jobTitle: profile.role,
        email: `mailto:${profile.email}`,
        url: siteUrl,
        description: profile.summary,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Gurugram",
          addressCountry: "IN",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: profile.education.institution,
        },
        worksFor: {
          "@type": "Organization",
          name: profile.now.company,
        },
        sameAs: [profile.links.github, profile.links.linkedin],
        knowsAbout: profile.capabilities.flatMap((group) =>
          group.items.filter((i) => i.depth === "built").map((i) => i.name),
        ),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: siteMeta.title,
        description: siteMeta.description,
        publisher: { "@id": `${siteUrl}/#person` },
      },
    ],
  };
}
