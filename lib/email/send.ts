// lib/email/send.ts
// sendEmail(): claim the (userId, type, refId) key, render, deliver, record the result.
// It never throws, so a mail problem can't break sign-up, billing or any other request.
// Every step is logged through ./log (grep the terminal for "[EMAIL]").
import { connectToDB } from "@/lib/mongodb";
import { EmailLog, type EmailType } from "@/models/EmailLog";
import { deliver, emailConfigured } from "./client";
import { EMAIL_FROM } from "./config";
import { elog, errText, maskEmail } from "./log";
import { blockedReason, type EmailCategory } from "./suppress";
import type { Rendered } from "./types";

const MAX_ATTEMPTS = 3;
// A claim that never got a result (the process died mid-send) can be taken over after this long
const STALE_CLAIM_MS = 5 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SendArgs = {
  type: EmailType;
  /** Clerk userId, or "contact" / "system" for emails with no user */
  userId: string;
  /** What this email is about (order id, invite id, a random id ...). Same key = sent once. */
  refId: string;
  to: string | null | undefined;
  from?: string;
  replyTo?: string;
  headers?: Record<string, string>;
  /** "marketing" is skipped for anyone who unsubscribed. Everything defaults to transactional. */
  category?: EmailCategory;
  render: () => Rendered;
};

export type SendResult = { status: "sent" | "skipped" | "failed"; reason?: string };

export async function sendEmail(args: SendArgs): Promise<SendResult> {
  const { type, userId, refId } = args;
  const t0 = Date.now();
  const to = (args.to ?? "").trim();
  const tag = { type, userId, refId, to: maskEmail(to) };

  try {
    elog("debug", "start", tag);

    if (!EMAIL_RE.test(to)) {
      elog("warn", "skipped: no valid recipient address", tag);
      return { status: "skipped", reason: "no-recipient" };
    }
    // Checked before claiming, so running without a key (local dev) doesn't use up the one-time key
    if (!emailConfigured()) {
      elog("warn", "skipped: email provider is not configured (is RESEND_API_KEY set, and did you restart the server?)", {
        ...tag,
        provider: process.env.EMAIL_PROVIDER || "resend",
      });
      return { status: "skipped", reason: "not-configured" };
    }

    await connectToDB();

    // Never email an address that bounced or complained; marketing also respects unsubscribes
    const blocked = await blockedReason(to, args.category ?? "transactional");
    if (blocked) {
      elog("info", "skipped: address is on the suppression list", { ...tag, reason: blocked, category: args.category ?? "transactional" });
      return { status: "skipped", reason: `suppressed-${blocked}` };
    }

    // Claim the key. A duplicate means it was already sent (or is being sent); a failed or abandoned one may be retried.
    const key = { userId, type, refId };
    let attempt = 1;
    try {
      await EmailLog.create({ ...key, to, status: "claimed" });
      elog("debug", "claimed", tag);
    } catch (e: any) {
      if (e?.code !== 11000) throw e;
      const retry = await EmailLog.findOneAndUpdate(
        {
          ...key,
          attempts: { $lt: MAX_ATTEMPTS },
          $or: [{ status: "failed" }, { status: "claimed", updatedAt: { $lt: new Date(Date.now() - STALE_CLAIM_MS) } }],
        },
        { $set: { status: "claimed", to }, $inc: { attempts: 1 } },
        { new: true }
      );
      if (!retry) {
        const existing = await EmailLog.findOne(key).select("status attempts sentAt updatedAt").lean<{
          status?: string; attempts?: number; sentAt?: Date; updatedAt?: Date;
        }>();
        elog("info", "skipped: this email was already handled", {
          ...tag,
          existingStatus: existing?.status,
          attempts: existing?.attempts,
          sentAt: existing?.sentAt?.toISOString(),
          note:
            existing?.status === "claimed" ? "another request is sending it right now (or it died; retried after 5 min)"
            : existing?.status === "failed" ? `gave up after ${MAX_ATTEMPTS} attempts` : undefined,
        });
        return { status: "skipped", reason: "duplicate" };
      }
      attempt = retry.attempts ?? attempt + 1;
      elog("info", "retrying an earlier failed or abandoned send", { ...tag, attempt });
    }

    const tRender = Date.now();
    const { subject, html, text } = args.render();
    elog("debug", "rendered", { ...tag, subject, htmlBytes: html.length, ms: Date.now() - tRender });

    const tSend = Date.now();
    const result = await deliver({ from: args.from ?? EMAIL_FROM, to, subject, html, text, replyTo: args.replyTo, headers: args.headers });

    if (result.ok) {
      await EmailLog.updateOne(key, { $set: { status: "sent", providerId: result.id, sentAt: new Date() }, $unset: { error: "" } });
      elog("info", "sent", { ...tag, attempt, providerId: result.id, sendMs: Date.now() - tSend, totalMs: Date.now() - t0 });
      return { status: "sent" };
    }

    await EmailLog.updateOne(key, { $set: { status: "failed", error: result.error.slice(0, 300) } });
    elog("error", "FAILED to send", { ...tag, attempt, error: result.error, sendMs: Date.now() - tSend, willRetry: attempt < MAX_ATTEMPTS });
    return { status: "failed", reason: result.error };
  } catch (e) {
    elog("error", "ERROR while sending (not the provider: our code or the database)", { ...tag, error: errText(e), totalMs: Date.now() - t0 });
    return { status: "failed", reason: errText(e) };
  }
}
