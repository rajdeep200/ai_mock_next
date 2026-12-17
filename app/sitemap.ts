// app/sitemap.ts
// Only public pages that search engines can actually open. Pages behind sign-in (/interview, /start-interview,
// /history, /dashboard ...) redirect to the sign-in screen, so listing them would only waste crawl budget.
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const pages: { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/blog/binary-search-beginners-guide", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog/ai-assisted-coding-interview-prep", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog/top-50-dsa-interview-questions", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog/what-is-mockqube", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/refund-policy", changeFrequency: "yearly", priority: 0.3 },
];

// No lastModified on purpose: stamping every page with "now" on each request tells crawlers nothing and
// teaches them to ignore the field. Add real dates per page when a page has one.
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: `${SITE_URL}${p.path === "/" ? "" : p.path}`, changeFrequency: p.changeFrequency, priority: p.priority }));
}
