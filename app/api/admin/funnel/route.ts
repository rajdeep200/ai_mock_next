// app/api/admin/funnel/route.ts
// The part of the funnel we can read straight from our own data (no tracking tool involved, so ad blockers can't hide it).
// Per week: new sign-ups, how many of those started / finished an interview, and orders created / paid. Admin bearer token only.
//   GET /api/admin/funnel?days=90
import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/authz";
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import InterviewSession from "@/models/InterviewSession";
import SubscriptionOrder from "@/models/SubscriptionOrder";
import { Referral } from "@/models/Referral";
import { InviteRedemption } from "@/models/InviteRedemption";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WEEK_MS = 7 * 86_400_000;
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : null);

export async function GET(req: Request) {
  if (!requireAdminToken(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const days = Math.min(365, Math.max(7, Number(new URL(req.url).searchParams.get("days")) || 90));
  const since = new Date(Date.now() - days * 86_400_000);

  await connectToDB();
  const users = await User.find({ createdAt: { $gte: since } }).select("clerkId createdAt plan").lean<{ clerkId: string; createdAt: Date; plan: string }[]>();
  const ids = users.map((u) => u.clerkId);

  const [started, finished, orders, referred, invited] = await Promise.all([
    InterviewSession.distinct("userId", { userId: { $in: ids } }),
    InterviewSession.distinct("userId", { userId: { $in: ids }, status: "completed", feedbackGenerated: true }),
    SubscriptionOrder.find({ createdAt: { $gte: since } }).select("userId status createdAt").lean<{ userId: string; status: string }[]>(),
    // Where each sign-up came from: a friend's referral link, an admin invite, or neither (direct)
    Referral.distinct("referredId", { referredId: { $in: ids }, status: { $ne: "rejected" } }),
    InviteRedemption.distinct("clerkId", { clerkId: { $in: ids } }),
  ]);
  const referredSet = new Set<string>(referred);
  const invitedSet = new Set<string>(invited);
  type Source = "referral" | "invite" | "direct";
  const sourceOf = (id: string): Source => (referredSet.has(id) ? "referral" : invitedSet.has(id) ? "invite" : "direct");
  const startedSet = new Set<string>(started);
  const finishedSet = new Set<string>(finished);
  const paidUsers = new Set(orders.filter((o) => o.status === "paid").map((o) => o.userId));
  const orderUsers = new Set(orders.map((o) => o.userId));

  // Bucket sign-ups into weeks, newest last
  const bySource = () => ({ referral: 0, invite: 0, direct: 0 });
  const weeks = new Map<number, { signedUp: number; startedInterview: number; finishedInterview: number; paid: number; bySource: Record<Source, number> }>();
  const weekStart = (d: Date) => Math.floor((d.getTime() - since.getTime()) / WEEK_MS);
  for (const u of users) {
    const k = weekStart(u.createdAt);
    const w = weeks.get(k) ?? { signedUp: 0, startedInterview: 0, finishedInterview: 0, paid: 0, bySource: bySource() };
    w.signedUp++;
    w.bySource[sourceOf(u.clerkId)]++;
    if (startedSet.has(u.clerkId)) w.startedInterview++;
    if (finishedSet.has(u.clerkId)) w.finishedInterview++;
    if (paidUsers.has(u.clerkId)) w.paid++;
    weeks.set(k, w);
  }

  const total = {
    signedUp: users.length,
    startedInterview: users.filter((u) => startedSet.has(u.clerkId)).length,
    finishedInterview: users.filter((u) => finishedSet.has(u.clerkId)).length,
    startedCheckout: users.filter((u) => orderUsers.has(u.clerkId)).length,
    paid: users.filter((u) => paidUsers.has(u.clerkId)).length,
    // Sign-ups split by source, with how many of each finished an interview
    bySource: (["referral", "invite", "direct"] as Source[]).map((src) => {
      const group = users.filter((u) => sourceOf(u.clerkId) === src);
      return { source: src, signedUp: group.length, finishedInterview: group.filter((u) => finishedSet.has(u.clerkId)).length, paid: group.filter((u) => paidUsers.has(u.clerkId)).length };
    }),
  };

  return NextResponse.json({
    days,
    note: "Counts are of users who SIGNED UP in the window and what they later did (cohort view). Visits before sign-up are in PostHog.",
    total,
    conversion: {
      signedUpToStarted: pct(total.startedInterview, total.signedUp),
      startedToFinished: pct(total.finishedInterview, total.startedInterview),
      signedUpToPaid: pct(total.paid, total.signedUp),
    },
    weeks: [...weeks.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([k, w]) => ({ weekStarting: new Date(since.getTime() + k * WEEK_MS).toISOString().slice(0, 10), ...w })),
  });
}
