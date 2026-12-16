"use client";

import Link from "next/link";
import "./consent.css";

// Shown only to visitors in the EU, UK and Switzerland (and when we can't tell). Accept and decline look the same on purpose.
export default function ConsentBanner({ onAccept, onDecline }: { onAccept: () => void; onDecline: () => void }) {
  return (
    <div className="mq-consent" role="dialog" aria-label="Analytics choice">
      <p>
        We use privacy-friendly analytics (PostHog, hosted in the EU) to see which pages help and which don&apos;t. It stores an anonymous ID in your browser and
        never your name, email, answers or code. <Link href="/privacy-policy">Details</Link>
      </p>
      <div className="mq-consent-actions">
        <button type="button" onClick={onDecline}>Decline</button>
        <button type="button" onClick={onAccept}>Accept</button>
      </div>
    </div>
  );
}
