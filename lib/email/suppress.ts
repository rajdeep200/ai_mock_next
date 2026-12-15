// lib/email/suppress.ts
// The suppression list (provider-neutral) and the signed unsubscribe links.
// A bounce webhook from any provider ends up in suppressAddress(); sendEmail asks blockedReason() before sending.
import { createHmac, timingSafeEqual } from "crypto";
import { connectToDB } from "@/lib/mongodb";
import { EmailSuppression, type SuppressionReason } from "@/models/EmailSuppression";
import { appUrl } from "./config";
import { elog, maskEmail } from "./log";

export type EmailCategory = "transactional" | "marketing";

export const normEmail = (e: string) => e.trim().toLowerCase();

/** Record that an address must not be emailed. A bounce or complaint always wins over an unsubscribe. */
export async function suppressAddress(email: string, reason: SuppressionReason, source: string): Promise<void> {
  const e = normEmail(email);
  await connectToDB();
  if (reason === "unsubscribed") {
    // Never downgrade a bounce/complaint to an unsubscribe
    await EmailSuppression.updateOne({ email: e }, { $setOnInsert: { email: e, reason, source } }, { upsert: true });
  } else {
    await EmailSuppression.updateOne({ email: e }, { $set: { reason, source }, $setOnInsert: { email: e } }, { upsert: true });
  }
  elog("info", "suppression recorded", { to: maskEmail(e), reason, source });
}

/** Why this address can't get this kind of email, or null if it can. */
export async function blockedReason(email: string, category: EmailCategory): Promise<SuppressionReason | null> {
  const row = await EmailSuppression.findOne({ email: normEmail(email) }).select("reason").lean<{ reason: SuppressionReason }>();
  if (!row) return null;
  if (row.reason === "unsubscribed" && category === "transactional") return null;
  return row.reason;
}

/** The addresses from `emails` that marketing must skip (any suppression reason). */
export async function marketingBlockedSet(emails: string[]): Promise<Set<string>> {
  if (!emails.length) return new Set();
  const rows = await EmailSuppression.find({ email: { $in: emails.map(normEmail) } }).select("email").lean<{ email: string }[]>();
  return new Set(rows.map((r) => r.email));
}

// ---- Signed unsubscribe links: nothing is stored, the link carries the address and a signature ----

const secret = () => process.env.UNSUBSCRIBE_SECRET || process.env.CRON_SECRET || "";
export const unsubscribeConfigured = () => Boolean(secret());

const sign = (email: string) => createHmac("sha256", secret()).update(`unsubscribe:${email}`).digest("base64url");

export function makeUnsubscribeToken(email: string): string {
  const e = normEmail(email);
  return `${Buffer.from(e).toString("base64url")}.${sign(e)}`;
}

/** The address inside a valid token, or null. Tokens don't expire: an old email must still be able to unsubscribe. */
export function readUnsubscribeToken(token: string | null | undefined): string | null {
  if (!token || !secret()) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  let email: string;
  try {
    email = Buffer.from(b64, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const want = Buffer.from(sign(email));
  const got = Buffer.from(sig);
  return got.length === want.length && timingSafeEqual(got, want) ? email : null;
}

/** The page people click in the email body, and the endpoint mail clients call for one-click unsubscribe. */
export const unsubscribePageUrl = (email: string) => `${appUrl()}/unsubscribe?token=${makeUnsubscribeToken(email)}`;
export const unsubscribeApiUrl = (email: string) => `${appUrl()}/api/unsubscribe?token=${makeUnsubscribeToken(email)}`;
