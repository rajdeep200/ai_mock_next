// lib/referral-server.ts
// Database side of the referral programme. The rules themselves are in lib/referral.ts.
//
// Flow: friend signs up through /r/<code> -> attachReferral (in /api/register, new accounts only) gives the friend Pro ->
// the friend's first scored interview -> qualifyReferral (from /api/interview/summary) -> rewardReferral adds days for the referrer.
// Nothing here throws into a request: a failed reward stays "qualified" and the daily cron retries it.
import mongoose from "mongoose";
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Referral } from "@/models/Referral";
import InterviewSession from "@/models/InterviewSession";
import { trackServer } from "@/lib/analytics/server";
import { sendReferralRewardEmail, sendTrialStartedEmail } from "@/lib/email";
import type { PlanId } from "@/lib/plans";
import {
  CODE_RE,
  MAX_REFERRAL_REWARDS,
  REFERRAL_DAYS,
  computeReferralGrant,
  generateReferralCode,
  normalizeEmail,
  referralsDisabled,
} from "@/lib/referral";

const DAY_MS = 86_400_000;
const tag = "[REFERRAL]";

// ---------- the referrer's own link ----------

/** The signed-in user's permanent code. Created on first view, so existing users get one too. */
export async function ensureReferralCode(clerkId: string): Promise<{ code: string | null; revoked: boolean }> {
  await connectToDB();
  const user = await User.findOne({ clerkId }).select("referralCode referralRevokedAt").lean<{ referralCode?: string; referralRevokedAt?: Date | null }>();
  if (!user) return { code: null, revoked: false };
  if (user.referralRevokedAt) return { code: null, revoked: true };
  if (user.referralCode) return { code: user.referralCode, revoked: false };

  for (let i = 0; i < 5; i++) {
    const code = generateReferralCode();
    try {
      // Only fills an empty slot, so two tabs opening the dashboard at once can't give one person two codes
      const res = await User.updateOne({ clerkId, referralCode: { $exists: false } }, { $set: { referralCode: code } });
      if (res.modifiedCount === 1) return { code, revoked: false };
      const again = await User.findOne({ clerkId }).select("referralCode").lean<{ referralCode?: string }>();
      if (again?.referralCode) return { code: again.referralCode, revoked: false };
    } catch (e: any) {
      if (e?.code !== 11000) throw e; // someone else already has this code: draw another
    }
  }
  return { code: null, revoked: false };
}

/** Counts only. Never anything about the friends themselves (no email, score or interview content). */
export async function referralStats(clerkId: string) {
  await connectToDB();
  const [user, joined, finished, rewarded] = await Promise.all([
    User.findOne({ clerkId }).select("referralRewards").lean<{ referralRewards?: number }>(),
    Referral.countDocuments({ referrerId: clerkId, status: { $ne: "rejected" } }),
    Referral.countDocuments({ referrerId: clerkId, status: { $in: ["qualified", "rewarded"] } }),
    Referral.aggregate<{ days: number }>([
      { $match: { referrerId: clerkId, status: "rewarded" } },
      { $group: { _id: null, days: { $sum: { $ifNull: ["$daysApplied", 0] } } } },
    ]),
  ]);
  const used = user?.referralRewards ?? 0;
  return {
    joined,
    finished,
    daysEarned: rewarded[0]?.days ?? 0,
    rewardsLeft: Math.max(0, MAX_REFERRAL_REWARDS - used),
    maxRewards: MAX_REFERRAL_REWARDS,
    daysPerFriend: REFERRAL_DAYS,
    paused: referralsDisabled(),
  };
}

/** Is this code real and not revoked? (For the landing page.) */
export async function isValidReferralCode(code: string): Promise<boolean> {
  if (!CODE_RE.test(code)) return false;
  await connectToDB();
  return !!(await User.exists({ referralCode: code, referralRevokedAt: null }));
}

// ---------- the friend signs up ----------

/**
 * Called by /api/register, only for an account created in that same request. Decided here, on the server: the browser
 * can only present a code, and the code is resolved to a referrer by us. Never throws.
 */
export async function attachReferral(friend: { clerkId: string; email?: string | null; fullName?: string | null }, rawCode: string): Promise<void> {
  try {
    if (referralsDisabled()) return;
    const code = (rawCode ?? "").trim().toLowerCase();
    if (!CODE_RE.test(code)) return;

    await connectToDB();
    const referrer = await User.findOne({ referralCode: code, referralRevokedAt: null }).select("clerkId email").lean<{ clerkId: string; email?: string }>();
    if (!referrer) return; // unknown or revoked code: ordinary sign-up
    await Referral.init(); // make sure the unique index exists

    const emailNorm = normalizeEmail(friend.email);
    let reject: string | null = null;
    if (referrer.clerkId === friend.clerkId || (emailNorm && emailNorm === normalizeEmail(referrer.email))) reject = "self";
    else if (emailNorm && (await Referral.exists({ referredEmailNorm: emailNorm }))) reject = "duplicate_email";

    try {
      await Referral.create({
        referrerId: referrer.clerkId,
        referredId: friend.clerkId,
        code,
        status: reject ? "rejected" : "attached",
        rejectReason: reject ?? undefined,
        referredEmailNorm: emailNorm || friend.clerkId,
      });
    } catch (e: any) {
      if (e?.code === 11000) return; // this account already has its first referrer
      throw e;
    }
    if (reject) {
      console.warn(`${tag} not attached`, { reason: reject, friend: friend.clerkId });
      return;
    }

    // Pro for the friend, no second "redeem" step. A brand-new account is free, but the filter keeps it safe anyway.
    const endsAt = new Date(Date.now() + REFERRAL_DAYS * DAY_MS);
    const res = await User.updateOne(
      { clerkId: friend.clerkId, plan: "free", $or: [{ subscriptionId: { $exists: false } }, { subscriptionId: { $in: [null, ""] } }] },
      { $set: { plan: "pro", planRenewsAt: endsAt } }
    );
    if (res.modifiedCount === 1) {
      await Referral.updateOne({ referredId: friend.clerkId }, { $set: { friendGrantedAt: new Date() } });
      await sendTrialStartedEmail({ clerkId: friend.clerkId, inviteId: "referral", email: friend.email, fullName: friend.fullName, days: REFERRAL_DAYS, endsAt });
    }
    trackServer(friend.clerkId, "referral_signup", { granted: res.modifiedCount === 1 });
  } catch (e) {
    console.error(`${tag} attach failed`, e);
  }
}

// ---------- the friend finishes a scored interview ----------

/**
 * Called after an interview's feedback is stored. Qualifies only when the friend has a completed session with generated
 * feedback AND a real score (percent is null for empty, abandoned or too-short interviews, and feedbackGenerated alone is also
 * true for those). Safe to call any number of times: only the first call per friend moves the referral forward.
 */
export async function qualifyReferral(friendId: string, sessionId?: string): Promise<void> {
  try {
    if (referralsDisabled()) return;
    await connectToDB();
    const ref = await Referral.findOne({ referredId: friendId, status: "attached" }).select("_id").lean<{ _id: mongoose.Types.ObjectId }>();
    if (!ref) return; // not a referred friend, or already qualified

    const scored = await InterviewSession.findOne({
      userId: friendId,
      status: "completed",
      feedbackGenerated: true,
      modelPreparationPercent: { $type: "number" },
      ...(sessionId ? { _id: sessionId } : {}),
    })
      .sort({ endTime: 1 })
      .select("_id")
      .lean<{ _id: mongoose.Types.ObjectId }>();
    if (!scored) return;

    const claimed = await Referral.findOneAndUpdate(
      { _id: ref._id, status: "attached" },
      { $set: { status: "qualified", qualifiedAt: new Date(), qualifyingSessionId: String(scored._id) } }
    );
    if (!claimed) return; // another request got there first
    trackServer(friendId, "referral_qualified");
    await rewardReferral(friendId);
  } catch (e) {
    console.error(`${tag} qualify failed (will be retried by the daily job)`, e);
  }
}

// ---------- the referrer is rewarded ----------

type Outcome = { referrerId: string; days: number; endsAt: Date; planId: PlanId };

/**
 * Moves one qualified referral to rewarded and adds the days, in ONE transaction: the claim, the 4-friend cap and the plan
 * update all commit together or not at all. A concurrent reward for the same referrer touches the same user document, so
 * the database reports a write conflict and the transaction re-runs on fresh data (no lost update).
 * If it fails, the referral stays "qualified" and is retried.
 */
export async function rewardReferral(friendId: string): Promise<void> {
  if (referralsDisabled()) return;
  let outcome: Outcome | null = null;
  const session = await mongoose.startSession();
  try {
    await connectToDB();
    await Referral.init();
    await session.withTransaction(async () => {
      outcome = null;
      const now = new Date();
      const ref = await Referral.findOneAndUpdate(
        { referredId: friendId, status: "qualified" },
        { $set: { status: "rewarded", rewardedAt: now } },
        { new: true, session }
      );
      if (!ref) return; // already rewarded, or never qualified

      const reject = async (reason: string) => {
        await Referral.updateOne({ _id: ref._id }, { $set: { status: "rejected", rejectReason: reason }, $unset: { rewardedAt: "" } }, { session });
      };

      const referrer = await User.findOne({ clerkId: ref.referrerId }).session(session);
      if (!referrer || referrer.referralRevokedAt) return reject("revoked");

      // The cap is part of the update filter, so two friends finishing together can't both take the last slot
      const slot = await User.updateOne(
        { clerkId: ref.referrerId, referralRewards: { $not: { $gte: MAX_REFERRAL_REWARDS } } },
        { $inc: { referralRewards: 1 } },
        { session }
      );
      if (slot.modifiedCount === 0) return reject("cap");

      const grant = computeReferralGrant(referrer, now);
      let days = 0;
      let planId: PlanId = "pro";
      let endsAt = now;
      if (grant.kind === "trial") {
        await User.updateOne(
          { clerkId: ref.referrerId },
          { $set: { plan: "pro", planRenewsAt: grant.planRenewsAt, cancelAtPeriodEnd: false }, $unset: { subscriptionId: "", subscriptionProvider: "" } },
          { session }
        );
        days = REFERRAL_DAYS; endsAt = grant.planRenewsAt;
      } else if (grant.kind === "extend") {
        await User.updateOne({ clerkId: ref.referrerId }, { $set: { planRenewsAt: grant.planRenewsAt } }, { session });
        days = REFERRAL_DAYS; endsAt = grant.planRenewsAt; planId = grant.plan;
      }
      await Referral.updateOne({ _id: ref._id }, { $set: { daysApplied: days } }, { session });
      outcome = { referrerId: ref.referrerId, days, endsAt, planId };
    });
  } catch (e) {
    console.error(`${tag} reward failed (stays qualified, will be retried)`, e);
    return;
  } finally {
    await session.endSession();
  }

  // After the commit, so a mail or analytics problem can never undo a reward
  const done = outcome as Outcome | null;
  if (!done) return;
  trackServer(done.referrerId, "referral_rewarded", { days: done.days });
  if (done.days > 0) {
    await sendReferralRewardEmail({ clerkId: done.referrerId, friendId, days: done.days, endsAt: done.endsAt, planId: done.planId });
  }
}

// ---------- daily safety net ----------

/** Finishes anything a failed request left half-done. Called by the daily cron. */
export async function retryPendingReferrals(): Promise<{ qualified: number; rewarded: number }> {
  const out = { qualified: 0, rewarded: 0 };
  if (referralsDisabled()) return out;
  try {
    await connectToDB();
    const cutoff = new Date(Date.now() - 5 * 60_000);
    // Friends who finished a scored interview but whose qualification step failed
    const attached = await Referral.find({ status: "attached", createdAt: { $lt: cutoff } }).limit(100).select("referredId").lean<{ referredId: string }[]>();
    for (const r of attached) {
      await qualifyReferral(r.referredId);
      const now = await Referral.exists({ referredId: r.referredId, status: { $ne: "attached" } });
      if (now) out.qualified++;
    }
    // Qualified but the reward step failed
    const pending = await Referral.find({ status: "qualified", updatedAt: { $lt: cutoff } }).limit(100).select("referredId").lean<{ referredId: string }[]>();
    for (const r of pending) {
      await rewardReferral(r.referredId);
      if (await Referral.exists({ referredId: r.referredId, status: "rewarded" })) out.rewarded++;
    }
  } catch (e) {
    console.error(`${tag} retry failed`, e);
  }
  return out;
}
