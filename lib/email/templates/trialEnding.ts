import { PLANS } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, fmtDate, p, shell } from "../layout";
import type { Rendered } from "../types";

export type TrialEndingData = { fullName?: string | null; endsAt: Date; daysLeft: number };

export function trialEndingEmail(d: TrialEndingData): Rendered {
  const name = firstName(d.fullName);
  const pro = PLANS.pro;
  const ends = fmtDate(d.endsAt);
  const when = d.daysLeft <= 1 ? "tomorrow" : `in ${d.daysLeft} days`;
  const practice = `${appUrl()}/start-interview`;
  const upgrade = `${appUrl()}/pricing`;

  const html = shell({
    preheader: `Your Pro trial ends on ${ends}.`,
    heading: `Your Pro trial ends ${when}`,
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`Your Pro trial ends on <b>${esc(ends)}</b>. Until then you can still run up to ${pro.monthlyInterviewCap} interviews a month of up to ${pro.maxMinutesPerInterview} minutes, with topic-wise practice.`) +
      button("Use your trial days", practice) +
      p("After that you move back to the Free plan automatically and nothing is charged. If you'd like to keep Pro, you can add a 30-day pass and your trial days are kept.") +
      p(`<a href="${esc(upgrade)}">See plans</a>`),
    footer: "You are receiving this because your MockQube Pro trial is about to end. Nothing will be charged.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `Your Pro trial ends on ${ends}. Until then you can still run up to ${pro.monthlyInterviewCap} interviews a month of up to ${pro.maxMinutesPerInterview} minutes, with topic-wise practice.`,
    `Use your trial days: ${practice}`,
    "",
    "After that you move back to the Free plan automatically and nothing is charged. If you'd like to keep Pro, you can add a 30-day pass and your trial days are kept.",
    `See plans: ${upgrade}`,
  ].join("\n");

  return { subject: `Your MockQube Pro trial ends ${when}`, html, text };
}
