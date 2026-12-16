// lib/analytics/server.ts
// Server-side events (sign-up, interview started, payment ...). These can't be blocked by ad blockers and don't need a banner,
// because they describe things the user did inside our own app and carry no personal data.
// trackServer never throws and never makes the request wait: it runs after the response is sent when it can.
import { PostHog } from "posthog-node";
import { after } from "next/server";
import { POSTHOG_KEY, POSTHOG_SERVER_HOST } from "./config";

let client: PostHog | null = null;
const getClient = () =>
  (client ??= new PostHog(POSTHOG_KEY, { host: POSTHOG_SERVER_HOST, flushAt: 1, flushInterval: 0, requestTimeout: 5000 }));

async function send(distinctId: string, event: string, props: Record<string, unknown>) {
  try {
    await getClient().captureImmediate({ distinctId, event, properties: { ...props, source: "server" } });
  } catch (e) {
    console.warn("[ANALYTICS] could not send event", event, e instanceof Error ? e.message : e);
  }
}

/**
 * distinctId is the Clerk user id, the same id the browser uses after sign-in, so PostHog joins the two into one person.
 * Keep props small and free of personal data (no names, emails, transcripts, code).
 */
export function trackServer(distinctId: string, event: string, props: Record<string, unknown> = {}): void {
  if (!POSTHOG_KEY || !distinctId) return;
  try {
    after(() => send(distinctId, event, props));
  } catch {
    // Not inside a request (a script, a test): fire and forget
    void send(distinctId, event, props);
  }
}
