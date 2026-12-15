// lib/email/config.ts
// Addresses and URLs used by every email. Override with env vars; the defaults match the verified domain.

export const EMAIL_FROM = process.env.EMAIL_FROM || "MockQube <support@mockqube.com>";
// Contact-form notifications come from a different address than the inbox they go to
export const EMAIL_CONTACT_FROM = process.env.EMAIL_CONTACT_FROM || "MockQube Contact <contact@mockqube.com>";
// The one real mailbox: replies go here and contact/ops emails are delivered here
export const SUPPORT_INBOX = process.env.SUPPORT_INBOX || "support@mockqube.com";

/** Public origin for links in emails, without a trailing slash (NEXT_PUBLIC_APP_URL has one in .env). */
export function appUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://www.mockqube.com";
  return url.replace(/\/+$/, "");
}

/** Postal address printed in the footer of marketing email (CAN-SPAM requires one). Marketing email is not sent without it. */
export const POSTAL_ADDRESS = (process.env.EMAIL_POSTAL_ADDRESS || "").trim();
