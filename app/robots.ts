import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or one-off pages: APIs, everything behind sign-in, and tokenised links
      disallow: [
        "/api/",
        "/admin/",
        "/home",
        "/dashboard",
        "/history",
        "/sessions/",
        "/interview",
        "/start-interview",
        "/billing/",
        "/invite/",
        "/r/",
        "/unsubscribe",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
