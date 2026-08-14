import { caseStudyProjects, projectBySlug } from "@/content/projects";
import { readCaseStudy } from "@/lib/content-fs";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return caseStudyProjects.map((project) => ({ slug: project.slug }));
}

export default async function Image({
  params,
}: {
  // Async in Next 16 — see the v16 upgrade notes on async request APIs.
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  const study = readCaseStudy(slug);

  return renderOgCard({
    kicker: project ? `Case study · ${project.org}` : "Case study",
    title: study?.frontmatter.title ?? project?.title ?? "Case study",
    description: study?.frontmatter.problem,
    chips: project?.stack ?? [],
  });
}
