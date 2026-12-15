// app/api/unsubscribe/route.ts
// POST only, on purpose: mail scanners and link previews fetch URLs with GET, which must never unsubscribe anyone.
// Used by the confirm button on /unsubscribe and by one-click unsubscribe in mail clients (RFC 8058).
import { NextRequest, NextResponse } from "next/server";
import { readUnsubscribeToken, suppressAddress } from "@/lib/email/suppress";
import { elog, errText, maskEmail } from "@/lib/email/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let token = req.nextUrl.searchParams.get("token");
  if (!token) {
    const body = await req.json().catch(() => null);
    token = typeof body?.token === "string" ? body.token : null;
  }

  const email = readUnsubscribeToken(token);
  if (!email) {
    elog("warn", "unsubscribe: invalid or missing token");
    return NextResponse.json({ error: "This unsubscribe link is not valid." }, { status: 400 });
  }

  try {
    await suppressAddress(email, "unsubscribed", "unsubscribe-link");
    elog("info", "unsubscribe: done", { to: maskEmail(email) });
    return NextResponse.json({ ok: true });
  } catch (e) {
    elog("error", "unsubscribe: database error", { error: errText(e) });
    return NextResponse.json({ error: "Something went wrong. Please try again, or email support@mockqube.com." }, { status: 500 });
  }
}
