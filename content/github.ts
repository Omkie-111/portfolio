/**
 * GitHub section configuration.
 *
 * This section is deliberately curated rather than a dump of every public repo.
 * The account holds 27 public repos, most of them 2023–24 exercises with no
 * description, plus two named `test` and `testt` — surfacing all of them would
 * work against the rest of the site. Nothing appears unless it is listed in
 * FEATURED_REPOS below, so the default is "hidden".
 */

/**
 * Ordered allowlist. These are the only repos the site will render, and each
 * one already carries a real description on GitHub — the UI shows GitHub's own
 * text rather than anything written here, so this list can never misdescribe a
 * repository.
 */
export const FEATURED_REPOS = [
  "Image_Reducer",
  "text-to-image",
  "credit_approval_system",
  "social-dilemma",
  "Vendor_Management_System",
  "Dish_Search_App",
] as const;

/**
 * Excluded from the language-percentage stats so scratch work and forks don't
 * skew the picture. (Forks are filtered separately via the API's `fork` flag.)
 */
export const EXCLUDED_FROM_STATS = new Set([
  "test",
  "testt",
  "Omkie-111", // profile README repo
  "portfolio", // superseded by this site
  "Library",
  "Gritworks",
  "parallel-befisc",
  "ConvoLingo-",
]);

/** How many curated repos to render at most. */
export const MAX_REPOS = 6;

/** Cache window for the build-time fetch, in seconds. */
export const GITHUB_REVALIDATE_SECONDS = 86_400;
