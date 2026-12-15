// app/api/webhooks/resend/route.ts
// Resend tells us about hard bounces and spam complaints here. We put those addresses on the suppression list
// so nothing is sent to them again. Configure it in Resend: Webhooks, events email.bounced + email.complained.
import { NextRequest, NextResponse } from "next/server";
import { verifySignature, parseProblem } from "@/lib/email/providers/resend-webhook";
import { suppressAddress } from "@/lib/email/suppress";
import { elog, errText, maskEmail } from "@/lib/email/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    elog("error", "webhook: RESEND_WEBHOOK_SECRET is not set, refusing events");
    return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  }

  const raw = await req.text(); // the signature covers the exact bytes, so read the body as text first
  if (!verifySignature(raw, req.headers, secret)) {
    elog("warn", "webhook: bad or missing signature, ignored");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const problem = parseProblem(body);
  if (!problem) {
    elog("debug", "webhook: event ignored (not a hard bounce or complaint)", { type: (body as { type?: string })?.type });
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    for (const address of problem.addresses) {
      elog("warn", `webhook: ${problem.kind}, suppressing address`, { to: maskEmail(address), detail: problem.detail });
      await suppressAddress(address, problem.kind, "provider-webhook");
    }
    return NextResponse.json({ ok: true, suppressed: problem.addresses.length });
  } catch (e) {
    elog("error", "webhook: could not record the suppression", { error: errText(e) });
    return NextResponse.json({ error: "Failed" }, { status: 500 }); // Resend retries on non-2xx
  }
}
