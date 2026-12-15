// app/api/contact/route.ts
// Public contact form. Emails the message to the support inbox with Reply-To set to the visitor.
// It never emails the visitor back (that would let anyone make us send mail to any address).
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDB } from "@/lib/mongodb";
import { EmailLog } from "@/models/EmailLog";
import { sendContactEmail } from "@/lib/email";
import { elog, errText, maskEmail } from "@/lib/email/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z
  .object({
    name: z.string().trim().min(1).max(80),
    email: z.string().trim().email().max(120),
    message: z.string().trim().min(1).max(4000),
    website: z.string().max(200).optional(), // honeypot: real visitors never see or fill it
  })
  .strict();

// Per-instance limit (best effort on serverless) plus a global hourly cap that is enforced in the database
const WINDOW_MS = 10 * 60 * 1000;
const PER_IP = 3;
const GLOBAL_PER_HOUR = 20;
const hits = new Map<string, number[]>();

function tooManyFromIp(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return recent.length > PER_IP;
}

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return fail(415, "Unsupported Media Type. Use application/json.");
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    elog("debug", "contact: rejected invalid input", { fields: parsed.error.issues.map((i) => i.path.join(".")) });
    return fail(400, "Please check your name, email and message.");
  }
  const { name, email, message, website } = parsed.data;

  // A bot filled the hidden field: pretend it worked and send nothing
  if (website) {
    elog("warn", "contact: honeypot filled, dropped silently", { from: maskEmail(email) });
    return NextResponse.json({ ok: true });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooManyFromIp(ip)) {
    elog("warn", "contact: per-IP limit hit", { from: maskEmail(email) });
    return fail(429, "Too many messages. Please try again in a few minutes.");
  }

  try {
    await connectToDB();
    const lastHour = await EmailLog.countDocuments({ type: "contact", createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) } });
    if (lastHour >= GLOBAL_PER_HOUR) {
      elog("warn", "contact: hourly cap reached", { lastHour, cap: GLOBAL_PER_HOUR });
      return fail(429, "We are getting a lot of messages right now. Please try again later.");
    }
  } catch (e) {
    elog("error", "contact: rate check failed, sending anyway", { error: errText(e) });
  }

  const result = await sendContactEmail({ name, email, message });
  if (result.status !== "sent") {
    elog("error", "contact: message NOT delivered to the support inbox", { status: result.status, reason: result.reason, from: maskEmail(email) });
    return fail(503, "We couldn't send your message. Please email support@mockqube.com instead.");
  }
  return NextResponse.json({ ok: true });
}
