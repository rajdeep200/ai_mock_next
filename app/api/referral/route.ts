// app/api/referral/route.ts
// GET: the signed-in user's own referral link and counts. Counts only: never a friend's email, score or interview content.
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ensureReferralCode, referralStats } from "@/lib/referral-server";
import { referralLink } from "@/lib/referral";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { code, revoked } = await ensureReferralCode(userId);
    if (revoked) return NextResponse.json({ revoked: true, link: null });
    if (!code) return NextResponse.json({ error: "No account record yet" }, { status: 404 });
    return NextResponse.json({ link: referralLink(code), ...(await referralStats(userId)) });
  } catch (e) {
    console.error("[REFERRAL_API_ERROR]", e);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
