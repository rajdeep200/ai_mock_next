// lib/email/providers/resend.ts
// The only file that knows about Resend. To move to another provider (e.g. Amazon SES) add a sibling
// file with the same `deliver` signature and select it in ../client.ts.
import { Resend } from "resend";
import { elog, errText, maskEmail } from "../log";
import type { DeliverResult, EmailMessage } from "../types";

const TIMEOUT_MS = 10_000;

let client: Resend | null = null;

export const configured = () => Boolean(process.env.RESEND_API_KEY);

export async function deliver(msg: EmailMessage): Promise<DeliverResult> {
  const t0 = Date.now();
  try {
    client ??= new Resend(process.env.RESEND_API_KEY!);
    elog("debug", "resend: sending", {
      from: msg.from, to: maskEmail(msg.to), replyTo: msg.replyTo ? maskEmail(msg.replyTo) : undefined, subject: msg.subject,
    });
    const send = client.emails.send({
      from: msg.from,
      to: msg.to,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      ...(msg.replyTo ? { replyTo: msg.replyTo } : {}),
      ...(msg.headers ? { headers: msg.headers } : {}),
    });
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`no answer from Resend after ${TIMEOUT_MS / 1000}s`)), TIMEOUT_MS)
    );
    const { data, error } = await Promise.race([send, timeout]);
    if (error) {
      const status = "statusCode" in error ? ` (HTTP ${(error as { statusCode?: number | null }).statusCode})` : "";
      elog("error", "resend: rejected the message", { name: error.name, status: status.trim() || undefined, message: error.message, ms: Date.now() - t0, from: msg.from });
      return { ok: false, error: `${error.name}${status}: ${error.message}` };
    }
    elog("debug", "resend: accepted", { id: data?.id, ms: Date.now() - t0 });
    return { ok: true, id: data?.id };
  } catch (e) {
    elog("error", "resend: request failed (network, timeout or SDK error)", { error: errText(e), ms: Date.now() - t0 });
    return { ok: false, error: errText(e) };
  }
}
