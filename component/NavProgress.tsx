"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "./NavProgress.css";

type Phase = "idle" | "on" | "done";
// If the page never changes (a failed navigation), stop the bar instead of leaving it hanging
const GIVE_UP_MS = 20_000;

/**
 * Shows a thin bar at the top as soon as an internal link is clicked, and finishes it when the new page arrives.
 * Pages that load data on the server can take a moment; without this the click seems to do nothing.
 */
export default function NavProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const startedAt = useRef<string | null>(null); // the pathname we left, to know when we have arrived somewhere else
  const giveUp = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fade = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start: a click on an in-app link that goes to a different page
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url: URL;
      try { url = new URL(a.href, window.location.href); } catch { return; }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page (hash, filters): nothing to wait for
      if (!/^https?:$/.test(url.protocol)) return;

      if (fade.current) clearTimeout(fade.current);
      if (giveUp.current) clearTimeout(giveUp.current);
      startedAt.current = window.location.pathname;
      setPhase("on");
      document.documentElement.classList.add("navp-busy");
      giveUp.current = setTimeout(() => finish(), GIVE_UP_MS);
    };
    const finish = () => {
      document.documentElement.classList.remove("navp-busy");
      if (giveUp.current) clearTimeout(giveUp.current);
      startedAt.current = null;
      setPhase("done");
      fade.current = setTimeout(() => setPhase("idle"), 600);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (giveUp.current) clearTimeout(giveUp.current);
      if (fade.current) clearTimeout(fade.current);
      document.documentElement.classList.remove("navp-busy");
    };
  }, []);

  // Finish: the route changed
  useEffect(() => {
    if (startedAt.current && startedAt.current !== pathname) {
      document.documentElement.classList.remove("navp-busy");
      if (giveUp.current) clearTimeout(giveUp.current);
      startedAt.current = null;
      setPhase("done");
      if (fade.current) clearTimeout(fade.current);
      fade.current = setTimeout(() => setPhase("idle"), 600);
    }
  }, [pathname]);

  return (
    <>
      <div className={`navp${phase === "idle" ? "" : ` ${phase}`}`} aria-hidden="true"><i /></div>
      <span className="navp-sr" role="status" aria-live="polite">{phase === "on" ? "Loading page" : ""}</span>
    </>
  );
}
