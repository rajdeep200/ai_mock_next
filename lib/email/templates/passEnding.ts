import { PLANS, type PlanId } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, fmtDate, p, shell } from "../layout";
import type { Rendered } from "../types";

export type PassEndingData = { fullName?: string | null; planId: PlanId; endsAt: Date; daysLeft: number };

export function passEndingEmail(d: PassEndingData): Rendered {
  const name = firstName(d.fullName);
  const plan = PLANS[d.planId];
  const ends = fmtDate(d.endsAt);
  const link = `${appUrl()}/pricing`;
  const when = d.daysLeft <= 1 ? "tomorrow" : `in ${d.daysLeft} days`;

  const html = shell({
    preheader: `Your ${plan.label} pass ends on ${ends}.`,
    heading: `Your ${plan.label} pass ends ${when}`,
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`Your <b>${esc(plan.label)}</b> pass runs until <b>${esc(ends)}</b>. After that you move back to the Free plan (2 interviews a month, 15 minutes each).`) +
      p("Passes don't renew by themselves, so nothing will be charged. If you want to keep going, you can add another 30 days now and the time you have left is kept.") +
      button("Add another 30 days", link),
    footer: "You are receiving this because your MockQube pass is about to end. Passes never renew automatically.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `Your ${plan.label} pass runs until ${ends}. After that you move back to the Free plan (2 interviews a month, 15 minutes each).`,
    "Passes don't renew by themselves, so nothing will be charged. If you want to keep going, you can add another 30 days now and the time you have left is kept.",
    "",
    `Add another 30 days: ${link}`,
  ].join("\n");

  return { subject: `Your MockQube ${plan.label} pass ends ${when}`, html, text };
}
