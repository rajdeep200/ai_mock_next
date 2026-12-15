// lib/email/client.ts
// Picks the email provider. Everything else in the app calls `deliver()` (through ./send) and never
// imports a provider SDK directly. Set EMAIL_PROVIDER to switch (default: resend).
import type { DeliverResult, EmailMessage } from "./types";
import * as resend from "./providers/resend";
import { elog } from "./log";

const providerName = () => (process.env.EMAIL_PROVIDER || "resend").toLowerCase();

export function emailConfigured(): boolean {
  switch (providerName()) {
    case "resend":
      return resend.configured();
    default:
      return false;
  }
}

export async function deliver(msg: EmailMessage): Promise<DeliverResult> {
  switch (providerName()) {
    case "resend":
      return resend.deliver(msg);
    default:
      elog("error", "unknown EMAIL_PROVIDER (supported: resend)", { provider: providerName() });
      return { ok: false, error: `Unknown EMAIL_PROVIDER "${providerName()}"` };
  }
}
