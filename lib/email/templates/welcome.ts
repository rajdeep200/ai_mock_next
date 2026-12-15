import { PLANS } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, p, shell, ul } from "../layout";
import type { Rendered } from "../types";

export function welcomeEmail(user: { fullName?: string | null }): Rendered {
  const name = firstName(user.fullName);
  const free = PLANS.free;
  const link = `${appUrl()}/start-interview?level=medium&duration=${free.maxMinutesPerInterview}`;
  const hello = name ? `Hi ${esc(name)},` : "Hi,";
  const tips = [
    "Use Chrome or Edge on a desktop or laptop.",
    "Allow the microphone when asked. You answer out loud.",
    "Headphones help if your microphone picks up the interviewer's voice.",
  ];

  const html = shell({
    preheader: `Your free plan: ${free.monthlyInterviewCap} mock interviews a month. No card needed.`,
    heading: "Welcome to MockQube",
    body:
      p(hello) +
      p(`Your account is ready. The Free plan includes <b>${free.monthlyInterviewCap} mock interviews a month</b>, up to ${free.maxMinutesPerInterview} minutes each, and needs no card.`) +
      p("Before you start:") +
      ul(tips.map(esc)) +
      button("Start your first interview", link) +
      p("Questions? Just reply to this email."),
    footer: "You are receiving this because you created a MockQube account.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `Your account is ready. The Free plan includes ${free.monthlyInterviewCap} mock interviews a month, up to ${free.maxMinutesPerInterview} minutes each, and needs no card.`,
    "",
    "Before you start:",
    ...tips.map((t) => `- ${t}`),
    "",
    `Start your first interview: ${link}`,
    "",
    "Questions? Just reply to this email.",
  ].join("\n");

  return { subject: "Welcome to MockQube", html, text };
}
