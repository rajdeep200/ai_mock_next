// lib/email/scheduled.ts
// Emails that are triggered by the calendar, not by a user action. Called once a day by /api/cron/email.
// Safe to run twice (or late): sendEmail's unique key means nobody gets the same reminder again, and a missed day
// is caught the next day because the window is "ends within N days", not "ends exactly N days from now".
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { EmailLog, type EmailType } from "@/models/EmailLog";
import InterviewSession from "@/models/InterviewSession";
import type { PlanId } from "@/lib/plans";
import { sendPassEndingEmail, sendTrialEndingEmail, sendFirstInterviewNudge, sendComeBackNudge } from "./notify";
import { marketingBlockedSet } from "./suppress";
import { elog, errText } from "./log";

const DAY_MS = 24 * 60 * 60 * 1000;
export const PASS_REMIND_DAYS = 3;
export const TRIAL_REMIND_DAYS = 2;
// Keeps one run inside the function's time limit. Anyone left over is still in the window and is picked up tomorrow.
const BATCH_LIMIT = 100;

type Candidate = { clerkId: string; email?: string; fullName?: string; plan: PlanId; planRenewsAt: Date };
export type TypeSummary = { due: number; sent: number; skipped: number; failed: number; alreadySent: number };
export type ScheduledSummary = Record<"pass_ending" | "trial_ending" | "nudge_first" | "nudge_back", TypeSummary>;

const refOf = (d: Date) => d.toISOString().slice(0, 10);
const empty = (): TypeSummary => ({ due: 0, sent: 0, skipped: 0, failed: 0, alreadySent: 0 });

/** Users from `found` that have no sent email of this type for the same expiry date yet (saves a claim attempt and a log line each). */
async function notYetSent(type: EmailType, found: Candidate[]): Promise<{ todo: Candidate[]; already: number }> {
  if (!found.length) return { todo: [], already: 0 };
  const rows = await EmailLog.find({ type, status: "sent", userId: { $in: found.map((u) => u.clerkId) } })
    .select("userId refId")
    .lean<{ userId: string; refId: string }[]>();
  const done = new Set(rows.map((r) => `${r.userId}|${r.refId}`));
  const todo = found.filter((u) => !done.has(`${u.clerkId}|${refOf(u.planRenewsAt)}`));
  return { todo, already: found.length - todo.length };
}

async function findEnding(kind: "pass" | "trial", now: Date): Promise<Candidate[]> {
  const days = kind === "pass" ? PASS_REMIND_DAYS : TRIAL_REMIND_DAYS;
  const hasSub = { subscriptionId: { $exists: true, $nin: [null, ""] } };
  const noSub = { $or: [{ subscriptionId: { $exists: false } }, { subscriptionId: { $in: [null, ""] } }] };
  const filter =
    kind === "pass"
      ? { plan: { $in: ["starter", "pro"] }, ...hasSub }
      : { plan: "pro", ...noSub };
  return User.find({
    ...filter,
    planRenewsAt: { $gt: now, $lte: new Date(now.getTime() + days * DAY_MS) },
  })
    .sort({ planRenewsAt: 1 })
    .limit(BATCH_LIMIT)
    .select("clerkId email fullName plan planRenewsAt")
    .lean<Candidate[]>();
}

export async function runScheduledEmails(now = new Date()): Promise<ScheduledSummary> {
  const t0 = Date.now();
  const out: ScheduledSummary = { pass_ending: empty(), trial_ending: empty(), nudge_first: empty(), nudge_back: empty() };
  elog("info", "scheduled run: starting", { at: now.toISOString() });

  await connectToDB();

  for (const kind of ["pass", "trial"] as const) {
    const type = kind === "pass" ? "pass_ending" : "trial_ending";
    const sum = out[type];
    try {
      const found = await findEnding(kind, now);
      const { todo, already } = await notYetSent(type, found);
      sum.due = todo.length;
      sum.alreadySent = already;
      elog("info", `scheduled run: ${type} candidates`, { inWindow: found.length, alreadySent: already, toSend: todo.length, batchLimit: BATCH_LIMIT });
      if (found.length === BATCH_LIMIT) elog("warn", `scheduled run: ${type} hit the batch limit, the rest go out on the next run`, { batchLimit: BATCH_LIMIT });

      // One at a time: keeps database and provider load low, and the provider's rate limit is small
      for (const u of todo) {
        const daysLeft = Math.max(1, Math.ceil((u.planRenewsAt.getTime() - now.getTime()) / DAY_MS));
        const base = { clerkId: u.clerkId, email: u.email, fullName: u.fullName, endsAt: u.planRenewsAt, daysLeft };
        const r = kind === "pass" ? await sendPassEndingEmail({ ...base, planId: u.plan }) : await sendTrialEndingEmail(base);
        sum[r.status === "sent" ? "sent" : r.status === "failed" ? "failed" : "skipped"]++;
      }
    } catch (e) {
      // One type failing (for example a database error) must not stop the other
      elog("error", `scheduled run: ${type} aborted`, { error: errText(e) });
      sum.failed++;
    }
  }

  await runNudges(now, out);

  elog("info", "scheduled run: finished", { ms: Date.now() - t0, ...out });
  return out;
}

// ---- Marketing nudges ----
// Rules: each nudge goes to a person once in their life (key refId "once"), nobody gets more than one marketing email
// in MARKETING_GAP_DAYS, and unsubscribed / bounced addresses are filtered out before we even try.

const FIRST_NUDGE_AFTER_DAYS = 2; // signed up at least this long ago ...
const FIRST_NUDGE_UNTIL_DAYS = 7; // ... and no more than this long ago (after that it would feel random)
const COME_BACK_AFTER_DAYS = 14;  // last interview at least this long ago ...
const COME_BACK_UNTIL_DAYS = 45;  // ... and no more than this long ago
const MARKETING_GAP_DAYS = 7;

type Person = { clerkId: string; email?: string; fullName?: string };

async function runNudges(now: Date, out: ScheduledSummary): Promise<void> {
  const kinds = [
    { type: "nudge_first" as const, find: findNoInterviewYet, send: sendFirstInterviewNudge },
    { type: "nudge_back" as const, find: findWentQuiet, send: sendComeBackNudge },
  ];
  for (const k of kinds) {
    const sum = out[k.type];
    try {
      const found = await k.find(now);
      const todo = await onlyReachable(k.type, found, now);
      sum.due = todo.length;
      sum.alreadySent = found.length - todo.length; // already nudged, unsubscribed, bounced or emailed recently
      elog("info", `scheduled run: ${k.type} candidates`, { inWindow: found.length, toSend: todo.length, batchLimit: BATCH_LIMIT });
      for (const u of todo) {
        const r = await k.send(u);
        sum[r.status === "sent" ? "sent" : r.status === "failed" ? "failed" : "skipped"]++;
      }
    } catch (e) {
      elog("error", `scheduled run: ${k.type} aborted`, { error: errText(e) });
      sum.failed++;
    }
  }
}

/** Signed up 2 to 7 days ago and never started an interview. */
async function findNoInterviewYet(now: Date): Promise<Person[]> {
  const users = await User.find({
    createdAt: { $gt: new Date(now.getTime() - FIRST_NUDGE_UNTIL_DAYS * DAY_MS), $lte: new Date(now.getTime() - FIRST_NUDGE_AFTER_DAYS * DAY_MS) },
    email: { $exists: true, $ne: "" },
  })
    .sort({ createdAt: 1 })
    .limit(BATCH_LIMIT)
    .select("clerkId email fullName")
    .lean<Person[]>();
  if (!users.length) return [];
  const started = await InterviewSession.distinct("userId", { userId: { $in: users.map((u) => u.clerkId) } });
  const had = new Set<string>(started);
  return users.filter((u) => !had.has(u.clerkId));
}

/** Practised before, but the last interview was 14 to 45 days ago. */
async function findWentQuiet(now: Date): Promise<Person[]> {
  const last = await InterviewSession.aggregate<{ _id: string }>([
    { $group: { _id: "$userId", last: { $max: "$startTime" } } },
    { $match: { last: { $gt: new Date(now.getTime() - COME_BACK_UNTIL_DAYS * DAY_MS), $lte: new Date(now.getTime() - COME_BACK_AFTER_DAYS * DAY_MS) } } },
    { $sort: { last: 1 } },
    { $limit: BATCH_LIMIT },
  ]);
  if (!last.length) return [];
  return User.find({ clerkId: { $in: last.map((r) => r._id) }, email: { $exists: true, $ne: "" } })
    .select("clerkId email fullName")
    .lean<Person[]>();
}

/** Drops people who were already sent this nudge, are suppressed, or got any marketing email recently. */
async function onlyReachable(type: EmailType, found: Person[], now: Date): Promise<Person[]> {
  if (!found.length) return [];
  const ids = found.map((u) => u.clerkId);
  const [blocked, recent] = await Promise.all([
    marketingBlockedSet(found.map((u) => u.email ?? "")),
    EmailLog.find({
      userId: { $in: ids },
      $or: [{ type, status: { $in: ["sent", "claimed"] } }, { type: { $in: ["nudge_first", "nudge_back"] }, status: "sent", sentAt: { $gt: new Date(now.getTime() - MARKETING_GAP_DAYS * DAY_MS) } }],
    })
      .select("userId")
      .lean<{ userId: string }[]>(),
  ]);
  const skip = new Set(recent.map((r) => r.userId));
  return found.filter((u) => !skip.has(u.clerkId) && !blocked.has((u.email ?? "").trim().toLowerCase()));
}
