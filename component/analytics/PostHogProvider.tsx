"use client";

// Starts PostHog the careful way:
//  - nothing happens unless NEXT_PUBLIC_POSTHOG_KEY is set (local dev and previews stay silent)
//  - skipped for visitors with Do Not Track, and for anyone who declined
//  - EU/UK/Swiss visitors are asked first (see ConsentBanner); everyone else starts straight away
//  - posthog-js is loaded after the page is idle, through our own /ingest proxy so most ad blockers don't stop it
//  - session replay only runs on marketing pages (see REPLAY_PATHS), with every input masked
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import type { PostHog } from "posthog-js";
import { POSTHOG_KEY, POSTHOG_UI_HOST, replayAllowed } from "@/lib/analytics/config";
import { attach, disable, track } from "@/lib/analytics/client";
import ConsentBanner from "./ConsentBanner";

const CONSENT_KEY = "mq-analytics-consent"; // "granted" | "denied"

export default function PostHogProvider() {
  const pathname = usePathname();
  const { isLoaded, userId } = useAuth();
  const phRef = useRef<PostHog | null>(null);
  const identified = useRef(false);
  const [running, setRunning] = useState(false);
  const [asking, setAsking] = useState(false);

  const start = useCallback(async () => {
    if (phRef.current) return;
    const { default: posthog } = await import("posthog-js");
    posthog.init(POSTHOG_KEY, {
      api_host: "/ingest",
      ui_host: POSTHOG_UI_HOST,
      person_profiles: "identified_only", // anonymous visits are counted in funnels but don't each become a "person"
      capture_pageview: "history_change", // also fires on App Router navigations
      autocapture: false, // we send named events only, so nothing on the interview page is captured by accident
      persistence: "localStorage", // no cookies
      respect_dnt: true,
      disable_session_recording: true, // switched on per page below
      session_recording: { maskAllInputs: true },
    });
    phRef.current = posthog;
    attach(posthog);
    setRunning(true);
  }, []);

  // Decide whether to run at all
  useEffect(() => {
    if (!POSTHOG_KEY) return disable();
    if (navigator.doNotTrack === "1") return disable();
    const stored = localStorage.getItem(CONSENT_KEY);
    if (stored === "denied") return disable();
    if (stored === "granted") {
      void start();
      return;
    }
    let cancelled = false;
    const decide = async () => {
      try {
        const res = await fetch("/api/region", { cache: "no-store" });
        const { needsConsent } = await res.json();
        if (cancelled) return;
        if (needsConsent) setAsking(true);
        else void start();
      } catch {
        if (!cancelled) setAsking(true); // can't tell where they are: ask
      }
    };
    // Off the critical path: after the page is idle
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const id = idle ? idle(decide) : window.setTimeout(decide, 1500);
    return () => {
      cancelled = true;
      if (!idle) window.clearTimeout(id);
    };
  }, [start]);

  // Replay on marketing pages only
  useEffect(() => {
    const ph = phRef.current;
    if (!running || !ph) return;
    if (replayAllowed(pathname)) ph.startSessionRecording();
    else ph.stopSessionRecording();
  }, [running, pathname]);

  // Join the browser's anonymous visits to the account after sign-in (the id only, never name or email)
  useEffect(() => {
    const ph = phRef.current;
    if (!running || !ph || !isLoaded) return;
    if (userId) {
      ph.identify(userId);
      identified.current = true;
    } else if (identified.current) {
      ph.reset();
      identified.current = false;
    }
  }, [running, isLoaded, userId]);

  // Any element with data-track="event_name" is tracked on click; data-track-foo="x" becomes the property foo
  // (lets server-rendered pages track their buttons without turning into client components).
  useEffect(() => {
    if (!POSTHOG_KEY) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-track]") as HTMLElement | null;
      if (!el) return;
      const props: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(el.dataset)) {
        if (k === "track" || !k.startsWith("track") || v == null) continue;
        const name = k.slice(5, 6).toLowerCase() + k.slice(6);
        props[name] = v !== "" && !Number.isNaN(Number(v)) ? Number(v) : v;
      }
      track(el.dataset.track!, props);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!asking) return null;
  return (
    <ConsentBanner
      onAccept={() => {
        localStorage.setItem(CONSENT_KEY, "granted");
        setAsking(false);
        void start();
      }}
      onDecline={() => {
        localStorage.setItem(CONSENT_KEY, "denied");
        setAsking(false);
        disable();
      }}
    />
  );
}
