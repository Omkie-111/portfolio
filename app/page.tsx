import Link from "next/link";
import { featuredProjects, projects } from "@/content/projects";
import { ProjectList } from "@/components/project-list";
import { Capabilities } from "@/components/sections/capabilities";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { GithubActivity } from "@/components/sections/github-activity";
import { Hero } from "@/components/sections/hero";
import { Now } from "@/components/sections/now";
import { ArrowRight } from "@/components/icons";
import { Section } from "@/components/ui";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Now />

      <Section
        index="02"
        title="Selected work"
        id="work"
        aside={`${projects.length} projects`}
      >
        <ProjectList projects={featuredProjects} />

        <Link
          href="/work"
          className="group mt-6 inline-flex items-center gap-2 font-mono text-xs text-fg-muted transition-colors hover:text-fg"
        >
          All {projects.length} projects
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </Section>

      <Capabilities />
      <Experience />
      <GithubActivity />
      <Contact />
    </>
  );
}
