// app/api/register/route.ts
// Creates the signed-in user's database record on first visit. The identity comes from Clerk's session,
// never from the request body, so nobody can register (or send a welcome email to) someone else's address.
import { trackServer } from "@/lib/analytics/server";
import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectToDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { sendWelcomeEmail } from "@/lib/email";
import { elog } from "@/lib/email/log";

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDB();

    const existing = await User.findOne({ clerkId: userId });
    if (existing) return NextResponse.json({ message: "User already exists", user: existing });

    const cu = await currentUser();
    const email = cu?.primaryEmailAddress?.emailAddress ?? cu?.emailAddresses?.[0]?.emailAddress;
    if (!email) return NextResponse.json({ error: "No email address on this account" }, { status: 400 });
    const fullName = cu?.fullName ?? [cu?.firstName, cu?.lastName].filter(Boolean).join(" ");

    // Upsert so two tabs registering at once can't create two users or send two welcome emails
    let user;
    let created = false;
    try {
      const res = await User.findOneAndUpdate(
        { clerkId: userId },
        { $setOnInsert: { clerkId: userId, email, fullName } },
        { upsert: true, new: true, includeResultMetadata: true }
      );
      user = res.value;
      created = res.lastErrorObject?.updatedExisting === false;
    } catch (e: any) {
      if (e?.code !== 11000) throw e;
      user = await User.findOne({ clerkId: userId });
    }

    if (created) {
      elog("info", "register: new user created, sending welcome email", { userId });
      trackServer(userId, "signed_up");
      await sendWelcomeEmail({ clerkId: userId, email, fullName });
    } else {
      elog("debug", "register: user already existed (race), no welcome email", { userId });
    }

    return NextResponse.json({ message: "User registered successfully", user });
  } catch (error) {
    console.error("[Register API] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
