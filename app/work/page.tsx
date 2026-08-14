import type { Metadata } from "next";
import { caseStudyProjects, projects } from "@/content/projects";
import { ProjectList } from "@/components/project-list";
import { Container, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Production LLM and ML systems — conversation simulation, real-time pipelines, QLoRA fine-tuning, agentic RAG.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <Container className="py-14 sm:py-16">
      <header>
        <p className="label">Work</p>
        <h1 className="mt-4 max-w-2xl text-2xl font-semibold tracking-[-0.02em] text-fg sm:text-3xl">
          Systems I&rsquo;ve built and shipped
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fg-muted">
          Most of this work is proprietary, so there&rsquo;s no repository to
          link. Where I can write about the design without disclosing anything, I
          have — {caseStudyProjects.length} of the {projects.length} below have a
          full case study covering the architecture, the tradeoffs, and what
          I&rsquo;d do differently.
        </p>
      </header>

      <div className="mt-12">
        <SectionHeading
          index="01"
          title="Case studies"
          aside={`${caseStudyProjects.length}`}
        />
        <div className="mt-6">
          <ProjectList projects={caseStudyProjects} />
        </div>
      </div>

      <div className="mt-14">
        <SectionHeading
          index="02"
          title="Also shipped"
          aside={`${projects.length - caseStudyProjects.length}`}
        />
        <div className="mt-6">
          <ProjectList
            projects={projects.filter((p) => !p.caseStudy)}
            startIndex={caseStudyProjects.length + 1}
          />
        </div>
      </div>
    </Container>
  );
}
