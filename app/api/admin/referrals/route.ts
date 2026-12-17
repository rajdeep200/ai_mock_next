// app/api/admin/referrals/route.ts
// Admin view of referrals and the revoke switch (bearer ADMIN_API_TOKEN).
//   GET  /api/admin/referrals                  totals by status
//   GET  /api/admin/referrals?clerkId=user_x   one referrer: code, rewards used, every friend row (ids only, no emails)
//   POST { clerkId, action: "revoke" | "restore" }  revoke kills the link and stops pending rewards; restore undoes it
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminToken } from "@/lib/authz";
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Referral } from "@/models/Referral";
import { referralsDisabled } from "@/lib/referral";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!requireAdminToken(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectToDB();
  const clerkId = new URL(req.url).searchParams.get("clerkId");

  if (!clerkId) {
    const rows = await Referral.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
    return NextResponse.json({ rewardsDisabled: referralsDisabled(), byStatus: Object.fromEntries(rows.map((r) => [r._id, r.n])) });
  }

  const user = await User.findOne({ clerkId }).select("referralCode referralRewards referralRevokedAt").lean<{ referralCode?: string; referralRewards?: number; referralRevokedAt?: Date | null }>();
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const friends = await Referral.find({ referrerId: clerkId })
    .sort({ createdAt: -1 })
    .limit(200)
    .select("referredId status rejectReason createdAt qualifiedAt rewardedAt daysApplied -_id")
    .lean();
  const asReferred = await Referral.findOne({ referredId: clerkId }).select("referrerId status rejectReason -_id").lean();
  return NextResponse.json({
    rewardsDisabled: referralsDisabled(),
    code: user.referralCode ?? null,
    revoked: !!user.referralRevokedAt,
    rewardsUsed: user.referralRewards ?? 0,
    referredBy: asReferred ?? null,
    friends,
  });
}

const bodySchema = z.object({ clerkId: z.string().min(1), action: z.enum(["revoke", "restore"]) }).strict();

export async function POST(req: Request) {
  if (!requireAdminToken(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  await connectToDB();
  const { clerkId, action } = parsed.data;
  const res = await User.updateOne({ clerkId }, { $set: { referralRevokedAt: action === "revoke" ? new Date() : null } });
  if (res.matchedCount === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ ok: true, clerkId, revoked: action === "revoke" });
}
