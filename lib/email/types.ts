// lib/email/types.ts
// Provider-neutral shapes. Nothing in here may mention a specific email provider.

export type EmailMessage = {
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  headers?: Record<string, string>;
};

export type DeliverResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

export type Rendered = { subject: string; html: string; text: string };
