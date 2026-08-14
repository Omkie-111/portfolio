import "server-only";

import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

/**
 * Shared Open Graph card renderer.
 *
 * Fonts are read from `assets/fonts/` rather than resolved out of the `geist`
 * package: node_modules layout is an implementation detail of a transitive
 * dependency, and an OG route that silently loses its typeface on a deploy is
 * hard to notice. Copies in the repo are stable.
 *
 * Colours are hard-coded here rather than read from CSS tokens — ImageResponse
 * renders outside the document, so there are no custom properties to resolve,
 * and OG cards have no theme to follow.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");

function font(file: string) {
  return fs.readFileSync(path.join(FONT_DIR, file));
}

const COLORS = {
  bg: "#1c1d20",
  grid: "rgba(237,238,240,0.05)",
  fg: "#eef0f2",
  muted: "#a2a6ad",
  subtle: "#71757c",
  accent: "#8ce8a8",
} as const;

export type OgCard = {
  /** Small mono line above the title. */
  kicker: string;
  title: string;
  /** Optional supporting line under the title. */
  description?: string;
  /** Mono chips along the bottom, e.g. stack or metrics. */
  chips?: string[];
};

export async function renderOgCard({
  kicker,
  title,
  description,
  chips = [],
}: OgCard) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: COLORS.bg,
          // Faint engineering grid, matching the site's hero treatment.
          backgroundImage: `linear-gradient(to right, ${COLORS.grid} 1px, transparent 1px), linear-gradient(to bottom, ${COLORS.grid} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          padding: "64px 72px",
          fontFamily: "Geist Mono",
        }}
      >
        {/* Top: kicker */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: 9,
              background: COLORS.accent,
            }}
          />
          <div
            style={{
              fontSize: 21,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: COLORS.subtle,
            }}
          >
            {kicker}
          </div>
        </div>

        {/* Middle: title + description */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontFamily: "Geist Sans",
              fontSize: title.length > 46 ? 60 : 72,
              lineHeight: 1.08,
              letterSpacing: -2,
              color: COLORS.fg,
              // Long case-study titles must not push the chips off the card.
              maxWidth: 1000,
            }}
          >
            {title}
          </div>

          {description ? (
            <div
              style={{
                marginTop: 26,
                fontSize: 25,
                lineHeight: 1.45,
                color: COLORS.muted,
                maxWidth: 900,
              }}
            >
              {description}
            </div>
          ) : null}
        </div>

        {/* Bottom: chips + identity */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            borderTop: `1px solid rgba(237,238,240,0.14)`,
            paddingTop: 26,
          }}
        >
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", maxWidth: 780 }}>
            {chips.slice(0, 5).map((chip) => (
              <div
                key={chip}
                style={{
                  display: "flex",
                  border: `1px solid rgba(237,238,240,0.18)`,
                  borderRadius: 4,
                  padding: "7px 13px",
                  fontSize: 20,
                  color: COLORS.muted,
                }}
              >
                {chip}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ fontSize: 24, color: COLORS.fg }}>{profile.name}</div>
            <div style={{ fontSize: 20, color: COLORS.subtle, marginTop: 6 }}>
              {profile.role}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist Mono", data: font("GeistMono-Regular.ttf"), weight: 400, style: "normal" },
        { name: "Geist Mono", data: font("GeistMono-Medium.ttf"), weight: 500, style: "normal" },
        { name: "Geist Sans", data: font("Geist-SemiBold.ttf"), weight: 600, style: "normal" },
      ],
    },
  );
}
