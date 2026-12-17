// app/r/[code]/ReferralClient.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { SignUpButton, SignInButton, useAuth } from "@clerk/nextjs";
import { PLANS } from "@/lib/plans";
import { REFERRAL_COOKIE, REFERRAL_COOKIE_DAYS, REFERRAL_DAYS } from "@/lib/referral-constants";

const AFTER_SIGN_UP = "/home";

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function ReferralClient({ code }: { code: string | null }) {
  const { isLoaded, isSignedIn } = useAuth();
  const pro = PLANS.pro;

  // Remember the code for the sign-up (a first-party cookie, so it survives the Google redirect). Only a valid code is stored;
  // the server looks the code up again and decides who it belongs to.
  useEffect(() => {
    if (!code) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${REFERRAL_COOKIE}=${code}; Max-Age=${REFERRAL_COOKIE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
  }, [code]);

  const perks = [
    `Up to ${pro.monthlyInterviewCap} interviews a month`,
    `Sessions up to ${pro.maxMinutesPerInterview} minutes`,
    "Scored feedback with a prep percentage",
    "Progress dashboard and skill trends",
  ];

  return (
    <div className="iv iv-page">
      <article className="iv-card">
        <div className="iv-top">
          <div className="iv-badge gift" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H8a2.5 2.5 0 110-5c2 0 4 5 4 5zM12 7h4a2.5 2.5 0 100-5c-2 0-4 5-4 5z" /></svg>
          </div>
          <div className="iv-eyebrow"><i />{code ? "A friend invited you" : "Welcome to MockQube"}</div>
          <h1>{code ? `Practise interviews out loud. ${REFERRAL_DAYS} days of Pro, on us.` : "Practise coding interviews out loud"}</h1>
          <p className="iv-lede">
            {code
              ? "Sign up through this link and Pro starts straight away. No card, nothing to redeem, and you move back to Free on your own when it ends."
              : "This invite link isn't valid any more, but you can still sign up and start with the Free plan."}
          </p>
        </div>

        {code && (
          <>
            <div className="iv-offer">
              <div>
                <div className="iv-big">{REFERRAL_DAYS}<small>days of Pro</small></div>
                <div className="iv-what">Free for new accounts created through this link</div>
              </div>
              <span className="iv-pill">No card needed</span>
            </div>
            <div className="iv-block">
              <h2>What's included</h2>
              <ul className="iv-perks">
                {perks.map((p) => (
                  <li key={p}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {isLoaded && isSignedIn && code && (
          <div className="iv-note info">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" /></svg>
            <span>You already have an account, and this offer is for new accounts only. You can invite your own friends from your dashboard.</span>
          </div>
        )}

        <div className="iv-actions">
          {!isLoaded ? null : isSignedIn ? (
            <>
              <Link href="/dashboard" className="btn">Go to dashboard<Arrow /></Link>
            </>
          ) : (
            <>
              <SignUpButton mode="redirect" forceRedirectUrl={AFTER_SIGN_UP} fallbackRedirectUrl={AFTER_SIGN_UP}>
                <button type="button" className="btn" data-track="cta_click" data-track-where="referral_landing_signup">
                  {code ? `Claim ${REFERRAL_DAYS} days of Pro` : "Create free account"}<Arrow />
                </button>
              </SignUpButton>
              <SignInButton mode="redirect" forceRedirectUrl={AFTER_SIGN_UP} fallbackRedirectUrl={AFTER_SIGN_UP}>
                <button type="button" className="btn ghost">I already have an account</button>
              </SignInButton>
            </>
          )}
        </div>

        <p className="iv-fine">
          By signing up, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </article>
    </div>
  );
}
