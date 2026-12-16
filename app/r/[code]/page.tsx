// app/r/[code]/page.tsx
// Landing page for a friend's referral link. States the offer before sign-up; the client part remembers the code in a cookie
// so it survives sign-up (including the Google redirect). An unknown or revoked code still lets people sign up normally.
import type { Metadata } from "next";
import SiteShell from "@/component/site/SiteShell";
import "../../invite/[token]/invite.css";
import { isValidReferralCode } from "@/lib/referral-server";
import ReferralClient from "./ReferralClient";

export const metadata: Metadata = {
  title: "A friend invited you to MockQube",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function ReferralPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const valid = await isValidReferralCode(code.toLowerCase()).catch(() => false);
  return (
    <SiteShell>
      <ReferralClient code={valid ? code.toLowerCase() : null} />
    </SiteShell>
  );
}
