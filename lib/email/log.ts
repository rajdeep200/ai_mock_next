// lib/email/log.ts
// One logging helper for the email module, so every line looks the same and is easy to grep: `[EMAIL] <message> {json}`.
//
// Levels and where they show up (production builds strip console.log/info, keep warn/error; KEEP_LOGS=1 keeps all):
//   debug  step-by-step trace      -> console.log, only in development or when EMAIL_DEBUG=1
//   info   normal outcomes (sent)  -> console.log
//   warn   skipped / suspicious    -> console.warn  (still visible in production logs)
//   error  something failed        -> console.error (still visible in production logs)
//
// Never pass message bodies, API keys or full email addresses in `data`. Use maskEmail() for addresses.

export type EmailLogLevel = "debug" | "info" | "warn" | "error";

const debugOn = () => process.env.NODE_ENV !== "production" || process.env.EMAIL_DEBUG === "1";

/** `ada@example.com` -> `a**@example.com`: enough to recognise an address in a log without storing it. */
export function maskEmail(email: string | null | undefined): string {
  const e = (email ?? "").trim();
  const at = e.lastIndexOf("@");
  if (at < 1) return e ? "(invalid)" : "(none)";
  return `${e[0]}${"*".repeat(Math.min(at - 1, 6))}${e.slice(at)}`;
}

export function elog(level: EmailLogLevel, message: string, data?: Record<string, unknown>): void {
  if (level === "debug" && !debugOn()) return;
  const line = data ? `[EMAIL] ${message} ${safeJson(data)}` : `[EMAIL] ${message}`;
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

function safeJson(data: Record<string, unknown>): string {
  try {
    return JSON.stringify(data);
  } catch {
    return "(unserialisable)";
  }
}

/** Turn anything thrown into a short loggable string. */
export const errText = (e: unknown): string => (e instanceof Error ? `${e.name}: ${e.message}` : String(e)).slice(0, 300);
