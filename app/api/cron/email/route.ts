// app/api/cron/email/route.ts
// Daily scheduled emails (pass and trial reminders). Vercel Cron calls this with `Authorization: Bearer $CRON_SECRET`
// (schedule in vercel.json). Nobody else can run it: without the secret it answers 401.
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { runScheduledEmails } from "@/lib/email";
import { retryPendingReferrals } from "@/lib/referral-server";
import { elog, errText } from "@/lib/email/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorised(req: NextRequest, secret: string): boolean {
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    elog("error", "cron: CRON_SECRET is not set, refusing to run");
    return NextResponse.json({ error: "Cron is not configured" }, { status: 503 });
  }
  if (!authorised(req, secret)) {
    elog("warn", "cron: rejected a request with a missing or wrong secret");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runScheduledEmails();
    const referrals = await retryPendingReferrals();
    return NextResponse.json({ ok: true, summary, referrals });
  } catch (e) {
    elog("error", "cron: scheduled run crashed", { error: errText(e) });
    return NextResponse.json({ error: "Scheduled run failed" }, { status: 500 });
  }
}
