import { PLANS, type PlanId } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, fmtDate, p, shell } from "../layout";
import type { Rendered } from "../types";

export type ReferralRewardData = { fullName?: string | null; days: number; endsAt: Date; planId: PlanId };

export function referralRewardEmail(d: ReferralRewardData): Rendered {
  const name = firstName(d.fullName);
  const plan = PLANS[d.planId].label;
  const ends = fmtDate(d.endsAt);
  const link = `${appUrl()}/start-interview`;

  const html = shell({
    preheader: `Your friend finished an interview. ${d.days} days added.`,
    heading: `You earned ${d.days} days of ${plan}`,
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`A friend you invited just finished their first scored interview, so we added <b>${d.days} days</b> to your ${esc(plan)} access. It now runs until <b>${esc(ends)}</b>.`) +
      button("Start an interview", link) +
      p("Thanks for spreading the word. You can see your invite link and what you have earned on your dashboard."),
    footer: "You are receiving this because someone you invited reached a milestone.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `A friend you invited just finished their first scored interview, so we added ${d.days} days to your ${plan} access. It now runs until ${ends}.`,
    "",
    `Start an interview: ${link}`,
    "",
    "Thanks for spreading the word. You can see your invite link and what you have earned on your dashboard.",
  ].join("\n");

  return { subject: `You earned ${d.days} days of MockQube ${plan}`, html, text };
}
