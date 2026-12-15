// Emails to ourselves: contact-form messages and ops alerts.
import { esc, shell } from "../layout";
import type { Rendered } from "../types";

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export function contactEmail(d: { name: string; email: string; message: string }): Rendered {
  const html = shell({
    preheader: `Message from ${oneLine(d.name)}`,
    heading: "New contact-form message",
    body:
      `<p style="margin:0 0 6px;font-size:15px"><b>From:</b> ${esc(d.name)} &lt;${esc(d.email)}&gt;</p>` +
      `<p style="margin:0 0 16px;font-size:13px;color:#6B665A">Reply to this email to answer them directly.</p>` +
      `<div style="white-space:pre-wrap;font-size:16px;line-height:1.6;border-left:3px solid #2B3AF0;padding-left:14px">${esc(d.message)}</div>`,
    footer: "Sent from the MockQube contact form.",
  });
  const text = `From: ${d.name} <${d.email}>\n\n${d.message}`;
  return { subject: `[Contact] ${oneLine(d.name).slice(0, 80)}`, html, text };
}

export function opsAlertEmail(d: { title: string; details: Record<string, unknown> }): Rendered {
  const lines = Object.entries(d.details).map(([k, v]) => `${k}: ${String(v)}`);
  const html = shell({
    preheader: d.title,
    heading: d.title,
    body: `<pre style="margin:0;font-size:14px;line-height:1.5;white-space:pre-wrap">${esc(lines.join("\n"))}</pre>`,
    footer: "Automatic alert from the MockQube server.",
  });
  return { subject: `[MockQube ops] ${oneLine(d.title)}`, html, text: `${d.title}\n\n${lines.join("\n")}` };
}
