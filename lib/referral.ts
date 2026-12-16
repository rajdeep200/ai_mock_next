// lib/referral.ts
// Pure rules for the referral programme (no database, safe to import anywhere and easy to test).
// The database side lives in lib/referral-server.ts.
import { randomInt } from "crypto";
import { effectivePlanId, type PlanId } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

/** Days of Pro the friend gets on sign-up, and days the referrer earns when the friend finishes a scored interview. */
export const REFERRAL_DAYS = 7;
/** A referrer is rewarded for at most this many friends (4 x 7 = 28 days). */
export const MAX_REFERRAL_REWARDS = 4;
/** Cookie that carries the code from /r/<code> through sign-up (including the Google redirect). */
export const REFERRAL_COOKIE = "mq_ref";
export const REFERRAL_COOKIE_DAYS = 30;

/** Global off switch: REFERRALS_DISABLED=1 stops new attributions and rewards (qualified friends wait). */
export const referralsDisabled = () => process.env.REFERRALS_DISABLED === "1";

// No 0/o/1/l/i, so a code read aloud or typed from a screenshot isn't ambiguous. 31 symbols ^ 8 = ~8.5e11 codes.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
export const CODE_RE = /^[a-hj-km-np-z2-9]{8}$/;

export function generateReferralCode(): string {
  let out = "";
  for (let i = 0; i < 8; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

export const referralLink = (code: string) => `${SITE_URL}/r/${code}`;

/**
 * One canonical form per mailbox, to catch self-referral through aliases:
 * lowercase, drop "+tag", Gmail ignores dots, googlemail.com is gmail.com.
 */
export function normalizeEmail(email: string | null | undefined): string {
  const e = (email ?? "").trim().toLowerCase();
  const at = e.lastIndexOf("@");
  if (at < 1) return e;
  let local = e.slice(0, at).split("+")[0];
  let domain = e.slice(at + 1);
  if (domain === "googlemail.com") domain = "gmail.com";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}

type PlanState = {
  plan?: string | null;
  planRenewsAt?: Date | string | null;
  subscriptionId?: string | null;
};

export type ReferralGrant =
  | { kind: "none" }
  // Free or lapsed: Pro for N days from now, as a trial. Any old subscription marker is removed so the
  // account doesn't look like a paying customer to the trial banner and the reminder emails.
  | { kind: "trial"; planRenewsAt: Date; clearSubscription: true }
  // Active trial or paid pass: the end date moves out by N days; the plan itself never changes.
  | { kind: "extend"; planRenewsAt: Date; plan: PlanId };

const DAY_MS = 86_400_000;

/** How N days are added for the referrer, by the rules in the spec. Never gives a hand-granted plan an end date. */
export function computeReferralGrant(user: PlanState, now: Date = new Date(), days = REFERRAL_DAYS): ReferralGrant {
  const effective = effectivePlanId(user, now);
  if (effective === "free") {
    return { kind: "trial", planRenewsAt: new Date(now.getTime() + days * DAY_MS), clearSubscription: true };
  }
  // Paid or trial plan that is still running. No end date means it was granted by hand: leave it alone.
  if (!user.planRenewsAt) return { kind: "none" };
  return { kind: "extend", plan: effective, planRenewsAt: new Date(new Date(user.planRenewsAt).getTime() + days * DAY_MS) };
}
