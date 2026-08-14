import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { Overlays } from "@/components/overlays";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { themeScript } from "@/components/theme-toggle";
import { personJsonLd, siteMeta, siteUrl } from "@/lib/site";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteMeta.title,
    template: `%s — ${profile.name}`,
  },
  description: siteMeta.description,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  keywords: [
    "AI engineer",
    "ML engineer",
    "LLM",
    "RAG",
    "agent orchestration",
    "QLoRA",
    "LLM evaluation",
    "Python",
    profile.name,
  ],
  openGraph: {
    type: "profile",
    siteName: profile.name,
    title: siteMeta.title,
    description: siteMeta.description,
    url: siteUrl,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteMeta.title,
    description: siteMeta.description,
  },
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": `${siteUrl}/writing/rss.xml` },
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  // Matches the light/dark --bg tokens so the browser chrome doesn't clash.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfb" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1d20" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Stamps the stored theme before first paint to avoid a flash. */}
        <script
          dangerouslySetInnerHTML={{ __html: themeScript }}
          suppressHydrationWarning
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-fg">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:border focus:border-rule-strong focus:bg-surface focus:px-3 focus:py-2 focus:font-mono focus:text-xs"
        >
          Skip to content
        </a>

        <SiteHeader />

        <main id="main" className="flex-1">
          {children}
        </main>

        <SiteFooter />
        <Overlays />
      </body>
    </html>
  );
}
