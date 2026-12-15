// app/unsubscribe/page.tsx
import type { Metadata } from "next";
import SiteShell from "@/component/site/SiteShell";
import { readUnsubscribeToken } from "@/lib/email/suppress";
import { maskEmail } from "@/lib/email/log";
import UnsubscribeButton from "./UnsubscribeButton";

export const metadata: Metadata = {
  title: "Unsubscribe | MockQube",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const email = readUnsubscribeToken(token);

  return (
    <SiteShell>
      <div className="formcard" style={{ maxWidth: 520, margin: "40px auto" }}>
        {email && token ? (
          <>
            <h2>Unsubscribe from MockQube emails?</h2>
            <p className="hint">
              We will stop sending tips and reminders to <b>{maskEmail(email)}</b>. You will still get emails about your own
              account, such as receipts and when a plan is about to end.
            </p>
            <UnsubscribeButton token={token} />
          </>
        ) : (
          <>
            <h2>This link isn&apos;t valid</h2>
            <p className="hint">
              It may have been cut short when copied. Email <a href="mailto:support@mockqube.com">support@mockqube.com</a> and we will remove you by hand.
            </p>
          </>
        )}
      </div>
    </SiteShell>
  );
}
