"use client";

import { useState } from "react";

export default function UnsubscribeButton({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const onClick = async () => {
    setState("busy");
    setError(null);
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (res.ok) return setState("done");
      const body = await res.json().catch(() => null);
      setError(body?.error || "Something went wrong. Please try again.");
    } catch {
      setError("Network error. Please try again.");
    }
    setState("idle");
  };

  if (state === "done") {
    return <p className="hint" role="status"><b>Done.</b> You won&apos;t get any more tips or reminders from us.</p>;
  }
  return (
    <div className="foot">
      <button type="button" className="btn" onClick={onClick} disabled={state === "busy"}>
        {state === "busy" ? "Working…" : "Yes, unsubscribe me"}
      </button>
      {error && <span className="hint" role="alert" style={{ color: "#C0392B", fontWeight: 600 }}>{error}</span>}
    </div>
  );
}
