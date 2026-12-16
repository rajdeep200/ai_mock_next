// lib/email/notify.ts
// One function per scenario. Callers pass facts; this file decides the key, recipient and template.
// All of them are safe to call more than once and never throw (see sendEmail).
import { randomUUID } from "crypto";
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import type { PlanId } from "@/lib/plans";
import { sendEmail, type SendResult } from "./send";
import { elog, errText } from "./log";
import { EMAIL_CONTACT_FROM, SUPPORT_INBOX, POSTAL_ADDRESS } from "./config";
import { unsubscribeApiUrl, unsubscribeConfigured, unsubscribePageUrl } from "./suppress";
import { welcomeEmail } from "./templates/welcome";
import { receiptEmail } from "./templates/receipt";
import { paymentFailedEmail } from "./templates/paymentFailed";
import { trialStartedEmail } from "./templates/trialStarted";
import { passEndingEmail } from "./templates/passEnding";
import { trialEndingEmail } from "./templates/trialEnding";
import { nudgeFirstEmail } from "./templates/nudgeFirst";
import { nudgeBackEmail } from "./templates/nudgeBack";
import { referralRewardEmail } from "./templates/referralReward";
import { contactEmail, opsAlertEmail } from "./templates/internal";

type Recipient = { email?: string | null; fullName?: string | null };

async function recipientFor(clerkId: string): Promise<Recipient | null> {
  try {
    await connectToDB();
    const user = await User.findOne({ clerkId }).select("email fullName").lean<Recipient>();
    if (!user) elog("warn", "recipient lookup: no user record for this Clerk id", { userId: clerkId });
    else if (!user.email) elog("warn", "recipient lookup: user has no email on file", { userId: clerkId });
    return user;
  } catch (e) {
    elog("error", "recipient lookup failed (database)", { userId: clerkId, error: errText(e) });
    return null;
  }
}

/** Once per new account. */
export function sendWelcomeEmail(u: { clerkId: string; email?: string | null; fullName?: string | null }): Promise<SendResult> {
  return sendEmail({ type: "welcome", userId: u.clerkId, refId: "signup", to: u.email, render: () => welcomeEmail(u) });
}

/** Once per referred friend: tells the referrer their friend finished, and what was added. Never names the friend. */
export async function sendReferralRewardEmail(o: {
  clerkId: string; friendId: string; days: number; endsAt: Date; planId: PlanId;
}): Promise<SendResult> {
  const user = await recipientFor(o.clerkId);
  return sendEmail({
    type: "referral_reward", userId: o.clerkId, refId: o.friendId, to: user?.email,
    render: () => referralRewardEmail({ fullName: user?.fullName, days: o.days, endsAt: o.endsAt, planId: o.planId }),
  });
}

/** Once per paid order. */
export async function sendReceiptEmail(o: {
  clerkId: string; orderId: string; planId: PlanId; amount: number; currency: string; validUntil?: Date | null;
}): Promise<SendResult> {
  const user = await recipientFor(o.clerkId);
  return sendEmail({
    type: "receipt", userId: o.clerkId, refId: o.orderId, to: user?.email,
    render: () => receiptEmail({ ...o, fullName: user?.fullName, paidOn: new Date() }),
  });
}

/** Once per order whose payment attempt failed. */
export async function sendPaymentFailedEmail(o: {
  clerkId: string; orderId: string; planId: PlanId; amount: number; currency: string;
}): Promise<SendResult> {
  const user = await recipientFor(o.clerkId);
  return sendEmail({
    type: "payment_failed", userId: o.clerkId, refId: o.orderId, to: user?.email,
    render: () => paymentFailedEmail({ ...o, fullName: user?.fullName }),
  });
}

/** Once per user and invite. */
export function sendTrialStartedEmail(o: {
  clerkId: string; inviteId: string; email?: string | null; fullName?: string | null; days: number; endsAt: Date;
}): Promise<SendResult> {
  return sendEmail({
    type: "trial_started", userId: o.clerkId, refId: o.inviteId, to: o.email,
    render: () => trialStartedEmail(o),
  });
}

/** Once per user and pass expiry date (a renewal moves the date, so the next pass gets its own reminder). */
export function sendPassEndingEmail(o: {
  clerkId: string; email?: string | null; fullName?: string | null; planId: PlanId; endsAt: Date; daysLeft: number;
}): Promise<SendResult> {
  return sendEmail({
    type: "pass_ending", userId: o.clerkId, refId: o.endsAt.toISOString().slice(0, 10), to: o.email,
    render: () => passEndingEmail(o),
  });
}

/** Once per user and trial end date. */
export function sendTrialEndingEmail(o: {
  clerkId: string; email?: string | null; fullName?: string | null; endsAt: Date; daysLeft: number;
}): Promise<SendResult> {
  return sendEmail({
    type: "trial_ending", userId: o.clerkId, refId: o.endsAt.toISOString().slice(0, 10), to: o.email,
    render: () => trialEndingEmail(o),
  });
}

// ---- Marketing: needs a postal address and an unsubscribe secret, and honours unsubscribes (see sendEmail) ----

function marketingReady(type: string, userId: string): boolean {
  if (!POSTAL_ADDRESS) {
    elog("warn", "skipped: marketing email needs EMAIL_POSTAL_ADDRESS (CAN-SPAM) and it is not set", { type, userId });
    return false;
  }
  if (!unsubscribeConfigured()) {
    elog("warn", "skipped: marketing email needs UNSUBSCRIBE_SECRET (or CRON_SECRET) for the unsubscribe link and it is not set", { type, userId });
    return false;
  }
  return true;
}

type MarketingTarget = { clerkId: string; email?: string | null; fullName?: string | null };

async function sendMarketing(
  type: "nudge_first" | "nudge_back",
  u: MarketingTarget,
  template: typeof nudgeFirstEmail,
): Promise<SendResult> {
  if (!marketingReady(type, u.clerkId)) return { status: "skipped", reason: "marketing-not-ready" };
  const email = u.email ?? "";
  return sendEmail({
    type, userId: u.clerkId, refId: "once", to: email, category: "marketing",
    // One-click unsubscribe, so mail clients can show their own "Unsubscribe" button (and spam filters trust us more)
    headers: email
      ? {
          "List-Unsubscribe": `<${unsubscribeApiUrl(email)}>, <mailto:${SUPPORT_INBOX}?subject=unsubscribe>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : undefined,
    render: () => template({ fullName: u.fullName, unsubscribeUrl: unsubscribePageUrl(email) }),
  });
}

/** Once per user, a few days after sign-up, if they have not started an interview. */
export const sendFirstInterviewNudge = (u: MarketingTarget) => sendMarketing("nudge_first", u, nudgeFirstEmail);

/** Once per user, if they practised before but have gone quiet. */
export const sendComeBackNudge = (u: MarketingTarget) => sendMarketing("nudge_back", u, nudgeBackEmail);

/** A visitor's message to support. Reply-To is the visitor, so answering the email answers them. */
export function sendContactEmail(m: { name: string; email: string; message: string }): Promise<SendResult> {
  return sendEmail({
    type: "contact", userId: "contact", refId: randomUUID(), to: SUPPORT_INBOX,
    from: EMAIL_CONTACT_FROM, replyTo: m.email, render: () => contactEmail(m),
  });
}

/** A heads-up to us. One alert per `key` (for example the order id), so a retry loop can't flood the inbox. */
export function sendOpsAlert(a: { key: string; title: string; details: Record<string, unknown> }): Promise<SendResult> {
  return sendEmail({
    type: "ops_alert", userId: "system", refId: a.key, to: SUPPORT_INBOX,
    from: EMAIL_CONTACT_FROM, render: () => opsAlertEmail(a),
  });
}
