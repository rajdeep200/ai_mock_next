import { PLANS } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, marketingFooter, marketingFooterText, p, shell } from "../layout";
import type { Rendered } from "../types";

export type NudgeData = { fullName?: string | null; unsubscribeUrl: string };

/** Sent once, a few days after sign-up, to someone who hasn't tried an interview yet. */
export function nudgeFirstEmail(d: NudgeData): Rendered {
  const name = firstName(d.fullName);
  const free = PLANS.free;
  const link = `${appUrl()}/start-interview?level=medium&duration=${free.maxMinutesPerInterview}`;
  const why = "You are receiving this because you created a MockQube account.";

  const html = shell({
    preheader: `A ${free.maxMinutesPerInterview}-minute practice round is waiting. No card needed.`,
    heading: "Your first mock interview is waiting",
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`You signed up for MockQube but haven't run an interview yet. The free plan gives you ${free.monthlyInterviewCap} a month, up to ${free.maxMinutesPerInterview} minutes each, and it takes about a minute to set up. You talk through a DSA problem out loud, write code if you want to, and get a scored report at the end.`) +
      button("Start a practice round", link) +
      p("Use Chrome or Edge on a desktop with a microphone for the best experience.") +
      p("If something stopped you, just reply to this email and tell us what. We read every reply."),
    footer: marketingFooter(why, d.unsubscribeUrl),
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `You signed up for MockQube but haven't run an interview yet. The free plan gives you ${free.monthlyInterviewCap} a month, up to ${free.maxMinutesPerInterview} minutes each, and it takes about a minute to set up. You talk through a DSA problem out loud, write code if you want to, and get a scored report at the end.`,
    "",
    `Start a practice round: ${link}`,
    "",
    "Use Chrome or Edge on a desktop with a microphone for the best experience.",
    "If something stopped you, just reply to this email and tell us what. We read every reply.",
    "",
    marketingFooterText(why, d.unsubscribeUrl),
  ].join("\n");

  return { subject: "Your first MockQube interview is waiting", html, text };
}
