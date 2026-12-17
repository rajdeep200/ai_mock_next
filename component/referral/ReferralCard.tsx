"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/client";
import "./referral.css";

type Data = {
  link: string;
  joined: number;
  finished: number;
  daysEarned: number;
  rewardsLeft: number;
  maxRewards: number;
  daysPerFriend: number;
  paused: boolean;
};

/**
 * "Invite a friend": the user's own link plus counts. Counts only: never a friend's email, score or interview content.
 * `where` says which page it is on, so PostHog shows which one gets the shares.
 */
export default function ReferralCard({ where, heading }: { where: "dashboard" | "feedback"; heading?: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let off = false;
    fetch("/api/referral", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!off && d?.link) setData(d as Data); })
      .catch(() => { /* a missing card is better than an error on someone else's page */ });
    return () => { off = true; if (timer.current) clearTimeout(timer.current); };
  }, []);

  if (!data) return null; // loading, signed out, or the link was revoked

  const days = data.daysPerFriend;
  const message = `I'm practising coding interviews out loud with MockQube. Sign up through my link and you get ${days} days of Pro free: ${data.link}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(data!.link);
    } catch {
      // Older browsers or blocked clipboard: select the text in a throwaway field
      const t = document.createElement("textarea");
      t.value = data!.link;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      t.remove();
    }
    track("referral_link_copied", { where });
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  }

  const share = (via: "whatsapp" | "linkedin") => track("referral_link_shared", { where, via });
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(message)}`;
  const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(data.link)}`;
  const full = data.rewardsLeft === 0;

  return (
    <section className="rfc" aria-label="Invite a friend">
      <span className="rfc-eyebrow"><i aria-hidden="true" />Invite a friend</span>
      <h2 className="rfc-title">{heading ?? `Give a friend ${days} days of Pro`}</h2>
      <p className="rfc-sub">
        They get {days} days of Pro when they sign up. You get {days} days of Pro when they finish their first scored interview.
      </p>

      <div className="rfc-row">
        <div className="rfc-link" title={data.link}>{data.link}</div>
        <button type="button" className="rfc-btn" onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
        <a className="rfc-btn ghost" href={whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => share("whatsapp")}>WhatsApp</a>
        <a className="rfc-btn ghost" href={linkedin} target="_blank" rel="noopener noreferrer" onClick={() => share("linkedin")}>LinkedIn</a>
      </div>
      <span className="rfc-live" role="status" aria-live="polite">{copied ? "Link copied" : ""}</span>

      <div className="rfc-stats">
        <div className="rfc-stat"><b>{data.joined}</b><span>Friends joined</span></div>
        <div className="rfc-stat"><b>{data.finished}</b><span>Finished an interview</span></div>
        <div className="rfc-stat"><b>{data.daysEarned}</b><span>Days earned</span></div>
        <div className="rfc-stat"><b>{data.rewardsLeft}</b><span>Rewards left (of {data.maxRewards})</span></div>
      </div>

      {data.paused && <p className="rfc-note warn">Referral rewards are paused for now. Your link still works and nothing you earned is lost.</p>}
      {!data.paused && full && <p className="rfc-note">You've earned the maximum. Friends who join through your link still get their {days} days.</p>}
    </section>
  );
}
