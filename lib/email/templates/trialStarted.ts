import { PLANS } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, fmtDate, p, shell } from "../layout";
import type { Rendered } from "../types";

export type TrialData = { fullName?: string | null; days: number; endsAt: Date };

export function trialStartedEmail(d: TrialData): Rendered {
  const name = firstName(d.fullName);
  const pro = PLANS.pro;
  const ends = fmtDate(d.endsAt);
  const link = `${appUrl()}/start-interview`;

  const html = shell({
    preheader: `${d.days} days of Pro, until ${ends}.`,
    heading: "Your Pro trial has started",
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`You have <b>${d.days} days of Pro</b>, until <b>${esc(ends)}</b>: up to ${pro.monthlyInterviewCap} interviews a month, ${pro.maxMinutesPerInterview} minutes each, and topic-wise practice.`) +
      button("Start an interview", link) +
      p("When the trial ends you move back to the Free plan automatically. No card was needed and nothing will be charged.") +
      p("We would love to hear what works and what doesn't. Just reply to this email."),
    footer: "You are receiving this because you started a MockQube trial through an invite or a friend's link.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `You have ${d.days} days of Pro, until ${ends}: up to ${pro.monthlyInterviewCap} interviews a month, ${pro.maxMinutesPerInterview} minutes each, and topic-wise practice.`,
    "",
    `Start an interview: ${link}`,
    "",
    "When the trial ends you move back to the Free plan automatically. No card was needed and nothing will be charged.",
    "We would love to hear what works and what doesn't. Just reply to this email.",
  ].join("\n");

  return { subject: "Your MockQube Pro trial has started", html, text };
}
