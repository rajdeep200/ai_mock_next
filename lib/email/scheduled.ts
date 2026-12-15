// lib/email/scheduled.ts
// Emails that are triggered by the calendar, not by a user action. Called once a day by /api/cron/email.
// Safe to run twice (or late): sendEmail's unique key means nobody gets the same reminder again, and a missed day
// is caught the next day because the window is "ends within N days", not "ends exactly N days from now".
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { EmailLog, type EmailType } from "@/models/EmailLog";
import type { PlanId } from "@/lib/plans";
import { sendPassEndingEmail, sendTrialEndingEmail } from "./notify";
import { elog, errText } from "./log";

const DAY_MS = 24 * 60 * 60 * 1000;
export const PASS_REMIND_DAYS = 3;
export const TRIAL_REMIND_DAYS = 2;
// Keeps one run inside the function's time limit. Anyone left over is still in the window and is picked up tomorrow.
const BATCH_LIMIT = 100;

type Candidate = { clerkId: string; email?: string; fullName?: string; plan: PlanId; planRenewsAt: Date };
export type TypeSummary = { due: number; sent: number; skipped: number; failed: number; alreadySent: number };
export type ScheduledSummary = Record<"pass_ending" | "trial_ending", TypeSummary>;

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
  const out: ScheduledSummary = { pass_ending: empty(), trial_ending: empty() };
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

  elog("info", "scheduled run: finished", { ms: Date.now() - t0, ...out });
  return out;
}
