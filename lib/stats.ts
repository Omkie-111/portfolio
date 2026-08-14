import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";

/**
 * Personal headline stats — about the person, not a company's product.
 *
 * The hero previously led with figures like "100K+ calls/month" and "20+
 * enterprise clients" — real numbers, but Darwix's and Knowmax's, not Om's.
 * These are about him instead: career span, breadth of employers, output, and
 * stack. Three of the four are computed directly from `content/experience.ts`
 * and `content/projects.ts`, so they can never drift out of sync with the
 * rest of the site the way a hand-typed figure could.
 */
export function personalStats() {
  const toolsBuilt = profile.capabilities
    .flatMap((group) => group.items)
    .filter((item) => item.depth === "built").length;

  return [
    { value: "2+", unit: "years experience" },
    { value: String(experience.length), unit: "companies" },
    { value: String(projects.length), unit: "projects shipped" },
    { value: String(toolsBuilt), unit: "tools in production" },
  ];
}
