// lib/analytics/client.ts
// track() for the browser. Safe to call anywhere, any time: before PostHog has loaded (or when the visitor said no, or when no
// key is set) it just queues a few events or drops them. posthog-js itself is loaded on demand so it never delays first paint.
type Props = Record<string, string | number | boolean | null | undefined>;
type PostHogLike = { capture: (event: string, props?: Props) => void };

let ph: PostHogLike | null = null;
let blocked = false;
const queue: [string, Props | undefined][] = [];
const MAX_QUEUE = 20;

export function track(event: string, props?: Props): void {
  if (blocked) return;
  if (ph) ph.capture(event, props);
  else if (queue.length < MAX_QUEUE) queue.push([event, props]);
}

/** Called by the provider once posthog-js is initialised. */
export function attach(instance: PostHogLike): void {
  ph = instance;
  for (const [e, p] of queue.splice(0)) instance.capture(e, p);
}

/** Called when analytics will not run (no key, declined, Do Not Track). Drops anything queued. */
export function disable(): void {
  blocked = true;
  queue.length = 0;
}
