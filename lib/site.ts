// lib/site.ts
// The one public address of the site, used for canonical links, the sitemap and robots.
// Hard-coded on purpose: it must be the same www address everywhere, and an env var set to a different form
// (https://mockqube.com without www) would give search engines conflicting signals.
export const SITE_URL = "https://www.mockqube.com";
