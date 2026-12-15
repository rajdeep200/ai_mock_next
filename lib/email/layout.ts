// lib/email/layout.ts
// Shared HTML shell and small helpers for every email. Inline styles and tables only: that is what mail clients support.
import { SUPPORT_INBOX, POSTAL_ADDRESS } from "./config";

const COBALT = "#2B3AF0";
const INK = "#16150F";
const MUTED = "#6B665A";
const PAPER = "#F4F1EA";

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export const firstName = (full?: string | null) => (full ?? "").trim().split(/\s+/)[0] ?? "";

export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export const fmtMoney = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

export const p = (html: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${INK}">${html}</p>`;

export const ul = (items: string[]) =>
  `<ul style="margin:0 0 16px;padding-left:20px;font-size:16px;line-height:1.6;color:${INK}">${items
    .map((i) => `<li style="margin-bottom:6px">${i}</li>`)
    .join("")}</ul>`;

export const button = (label: string, href: string) =>
  `<p style="margin:24px 0"><a href="${esc(href)}" style="display:inline-block;background:${COBALT};color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:14px 28px;border-radius:999px">${esc(label)}</a></p>`;

export const rows = (items: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-top:1px solid #E6E1D6">${items
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #E6E1D6;font-size:14px;color:${MUTED}">${esc(k)}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #E6E1D6;font-size:15px;font-weight:600;color:${INK}">${esc(v)}</td></tr>`
    )
    .join("")}</table>`;

export function shell(opts: { preheader: string; heading: string; body: string; footer: string }): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(opts.heading)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER}"><tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
    <tr><td style="padding:0 4px 16px;font-size:22px;font-weight:700;color:${INK}">MockQube<span style="color:${COBALT}">.</span></td></tr>
    <tr><td style="background:#ffffff;border-radius:20px;padding:32px 28px">
      <h1 style="margin:0 0 18px;font-size:24px;line-height:1.25;color:${INK}">${esc(opts.heading)}</h1>
      ${opts.body}
    </td></tr>
    <tr><td style="padding:18px 8px;font-size:13px;line-height:1.5;color:${MUTED}">${opts.footer}<br>MockQube &middot; <a href="mailto:${SUPPORT_INBOX}" style="color:${MUTED}">${SUPPORT_INBOX}</a></td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

/** Footer for marketing email: why they got it, a visible unsubscribe link and our postal address. */
export const marketingFooter = (why: string, unsubscribeUrl: string) =>
  `${esc(why)}<br><a href="${esc(unsubscribeUrl)}" style="color:${MUTED}">Unsubscribe</a><br>${esc(POSTAL_ADDRESS)}`;

export const marketingFooterText = (why: string, unsubscribeUrl: string) =>
  [why, `Unsubscribe: ${unsubscribeUrl}`, POSTAL_ADDRESS].join("\n");
