import { profile } from "@/content/profile";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";
import { personalStats } from "@/lib/stats";

export const alt = `${profile.name} — ${profile.role}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOgCard({
    kicker: `${profile.role} · ${profile.location}`,
    title: profile.tagline,
    // Personal stats, matching the hero — not a former employer's metrics.
    // Three, not four: a fourth wraps to a second row and crowds the name.
    chips: personalStats()
      .slice(0, 3)
      .map((stat) => `${stat.value} ${stat.unit}`),
  });
}
