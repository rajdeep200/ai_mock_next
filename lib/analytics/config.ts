// lib/analytics/config.ts
// Shared by the browser and server pieces. Analytics is OFF unless NEXT_PUBLIC_POSTHOG_KEY is set,
// so local development and preview builds send nothing unless you opt in.

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";
// Where the server talks to PostHog (EU cloud). The browser goes through our own /ingest proxy instead (see next.config.ts).
export const POSTHOG_SERVER_HOST = process.env.POSTHOG_HOST || "https://eu.i.posthog.com";
export const POSTHOG_UI_HOST = "https://eu.posthog.com";

/** Pages where session replay may run. Never the interview, the code editor or the feedback pages. */
export const REPLAY_PATHS = ["/", "/pricing", "/start-interview", "/about", "/contact", "/blog"];
export const replayAllowed = (path: string) => REPLAY_PATHS.some((p) => (p === "/" ? path === "/" : path === p || path.startsWith(`${p}/`)));

/** Countries where we ask before storing anything in the browser: EU/EEA, UK and Switzerland. */
export const CONSENT_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB", "CH",
]);
