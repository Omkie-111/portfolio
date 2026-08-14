import "server-only";

import fs from "node:fs";
import path from "node:path";
import { profile } from "@/content/profile";

/**
 * Whether the résumé PDF is actually present in public/.
 *
 * Checked at build time so a missing file degrades to the /resume page — which
 * is rendered from the same content source and prints cleanly — instead of
 * shipping a download link that 404s. Drop the PDF at
 * `public/om-pachauli-resume.pdf` and it lights up automatically.
 */
export const resumePdfExists: boolean = (() => {
  const relative = profile.links.resume.replace(/^\//, "");
  return fs.existsSync(path.join(process.cwd(), "public", relative));
})();

/** Where the primary "Résumé" call to action should point. */
export const resumeHref = resumePdfExists ? profile.links.resume : "/resume";
