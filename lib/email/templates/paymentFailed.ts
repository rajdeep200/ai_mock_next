import { PLANS, type PlanId } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, fmtMoney, p, shell } from "../layout";
import type { Rendered } from "../types";

export type PaymentFailedData = { fullName?: string | null; planId: PlanId; amount: number; currency: string; orderId: string };

export function paymentFailedEmail(d: PaymentFailedData): Rendered {
  const name = firstName(d.fullName);
  const plan = PLANS[d.planId];
  const amount = fmtMoney(d.amount, d.currency);
  const link = `${appUrl()}/pricing`;

  const html = shell({
    preheader: `Your ${plan.label} payment of ${amount} did not complete.`,
    heading: "Your payment didn't go through",
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`We could not complete your payment of <b>${esc(amount)}</b> for the <b>${esc(plan.label)}</b> pass. Your plan has not changed.`) +
      p("This is usually a bank or card issue and a second try often works.") +
      button("Try again", link) +
      p(`If you were charged, reply to this email with your order ID <b>${esc(d.orderId)}</b> and we will sort it out.`),
    footer: "You are receiving this because a payment on your MockQube account did not complete.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `We could not complete your payment of ${amount} for the ${plan.label} pass. Your plan has not changed.`,
    "This is usually a bank or card issue and a second try often works.",
    "",
    `Try again: ${link}`,
    "",
    `If you were charged, reply to this email with your order ID ${d.orderId} and we will sort it out.`,
  ].join("\n");

  return { subject: "Your MockQube payment didn't go through", html, text };
}
