// app/contact/ContactForm.tsx
"use client";

import { useState } from "react";
import { Arrow } from "@/component/home/icons";

type Errors = { name?: boolean; email?: boolean; msg?: boolean };

export default function ContactForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState("");
    const [website, setWebsite] = useState(""); // honeypot: hidden from people, bots fill it in
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [sendError, setSendError] = useState<string | null>(null);
    const [errors, setErrors] = useState<Errors>({});

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const next: Errors = {
            name: !name.trim(),
            email: !/^\S+@\S+\.\S+$/.test(email.trim()),
            msg: !msg.trim(),
        };
        setErrors(next);
        if (next.name || next.email || next.msg) return;

        setSending(true);
        setSendError(null);
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), message: msg.trim(), website }),
            });
            if (res.ok) {
                setSent(true);
            } else {
                const body = await res.json().catch(() => null);
                setSendError(body?.error || "We couldn't send your message. Please email support@mockqube.com instead.");
            }
        } catch {
            setSendError("Network error. Please try again, or email support@mockqube.com.");
        } finally {
            setSending(false);
        }
    };

    if (sent) {
        return (
            <div className="formcard reveal d2" role="status">
                <h2>Message sent</h2>
                <p className="hint">
                    Thanks, {name.trim().split(/\s+/)[0]}. We read every message and usually reply within 1–2 business days, to {email.trim()}.
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} className="formcard reveal d2" noValidate>
            <div className={`field${errors.name ? " bad" : ""}`}>
                <label htmlFor="name">Name</label>
                <input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    autoComplete="name"
                    maxLength={80}
                    aria-invalid={errors.name || undefined}
                />
                <div className="err">Please enter your name.</div>
            </div>

            <div className={`field${errors.email ? " bad" : ""}`}>
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    maxLength={120}
                    aria-invalid={errors.email || undefined}
                />
                <div className="err">Please enter a valid email address.</div>
            </div>

            <div className={`field${errors.msg ? " bad" : ""}`}>
                <label htmlFor="message">Message</label>
                <textarea
                    id="message"
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Tell us how we can help…"
                    maxLength={4000}
                    aria-invalid={errors.msg || undefined}
                />
                <div className="err">Please write a message.</div>
            </div>

            {/* Honeypot: off-screen and skipped by keyboards and screen readers */}
            <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
                <label htmlFor="website">Website</label>
                <input id="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            <div className="foot">
                <button type="submit" disabled={sending} className="btn">
                    {sending ? "Sending…" : <>Send message <Arrow /></>}
                </button>
                <span
                    className="hint"
                    role={sendError ? "alert" : undefined}
                    style={sendError ? { color: "#C0392B", fontWeight: 600 } : undefined}
                >
                    {sendError ?? "We'll reply to the email address above."}
                </span>
            </div>
        </form>
    );
}
