import type { NextConfig } from "next";
import createMDX from '@next/mdx'

const withMdx = createMDX({
  extension: /\.mdx?$/,
})

const nextConfig: NextConfig = {
  compiler: {
    removeConsole:
      process.env.KEEP_LOGS === "1"
        ? false
        : process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // The old voice-interview prototype at /mock-interview called an API route that no longer exists. Send old links to the home page.
  async redirects() {
    return [{ source: "/mock-interview", destination: "/", permanent: true }];
  },
  // PostHog is served through our own domain (/ingest) so most ad blockers don't block it. EU cloud hosts.
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://eu-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  // PostHog's API paths end in a slash, so don't redirect them
  skipTrailingSlashRedirect: true,
} satisfies NextConfig;

export default withMdx(nextConfig);
