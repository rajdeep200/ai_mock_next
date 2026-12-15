// lib/email/providers/resend-webhook.ts
// Resend signs webhooks with Svix. This file checks the signature and turns Resend's event into a provider-neutral one,
// so the route and the suppression list never see Resend's payload shape. An SES (SNS) parser would be a sibling file.
import { createHmac, timingSafeEqual } from "crypto";

export type DeliveryProblem = { kind: "bounced" | "complained"; addresses: string[]; detail?: string };

/** True if the Svix signature headers match the raw body. Rejects timestamps more than 5 minutes off (replay protection). */
export function verifySignature(rawBody: string, headers: Headers, secret: string): boolean {
  const id = headers.get("svix-id");
  const ts = headers.get("svix-timestamp");
  const sigs = headers.get("svix-signature");
  if (!id || !ts || !sigs) return false;
  const age = Math.abs(Date.now() / 1000 - Number(ts));
  if (!Number.isFinite(age) || age > 300) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${rawBody}`).digest();
  return sigs.split(" ").some((part) => {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) return false;
    const got = Buffer.from(value, "base64");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

/** A hard bounce or spam complaint, or null for every other event (delivered, opened, delayed, temporary bounce ...). */
export function parseProblem(body: unknown): DeliveryProblem | null {
  const ev = body as { type?: string; data?: { to?: string[] | string; bounce?: { type?: string; message?: string } } };
  const to = ev?.data?.to;
  const addresses = (Array.isArray(to) ? to : to ? [to] : []).filter((a): a is string => typeof a === "string");
  if (!addresses.length) return null;

  if (ev.type === "email.complained") return { kind: "complained", addresses };
  if (ev.type === "email.bounced") {
    const bounceType = (ev.data?.bounce?.type ?? "").toLowerCase();
    if (bounceType.includes("transient") || bounceType.includes("temporary")) return null; // mailbox full etc.: not dead
    return { kind: "bounced", addresses, detail: ev.data?.bounce?.message?.slice(0, 200) };
  }
  return null;
}
