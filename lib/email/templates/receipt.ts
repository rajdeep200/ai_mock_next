import { PLANS, type PlanId } from "@/lib/plans";
import { appUrl } from "../config";
import { button, esc, firstName, fmtDate, fmtMoney, p, rows, shell } from "../layout";
import type { Rendered } from "../types";

export type ReceiptData = {
  fullName?: string | null;
  planId: PlanId;
  amount: number;
  currency: string;
  orderId: string;
  paidOn: Date;
  validUntil?: Date | null;
};

export function receiptEmail(d: ReceiptData): Rendered {
  const name = firstName(d.fullName);
  const plan = PLANS[d.planId];
  const items: [string, string][] = [
    ["Plan", `${plan.label} (30-day pass)`],
    ["Amount paid", fmtMoney(d.amount, d.currency)],
    ["Order ID", d.orderId],
    ["Paid on", fmtDate(d.paidOn)],
  ];
  if (d.validUntil) items.push(["Access until", fmtDate(d.validUntil)]);
  const link = `${appUrl()}/start-interview`;

  const html = shell({
    preheader: `Payment received for your ${plan.label} pass.`,
    heading: "Payment received",
    body:
      p(name ? `Hi ${esc(name)},` : "Hi,") +
      p(`Thanks. Your <b>${esc(plan.label)}</b> pass is active: up to ${plan.monthlyInterviewCap} interviews a month, ${plan.maxMinutesPerInterview} minutes each.`) +
      rows(items) +
      p("Passes last 30 days and do not renew automatically, so you will never be charged again unless you buy another one.") +
      button("Start an interview", link) +
      p("Need help with this payment? Reply to this email with your order ID."),
    footer: "This is a payment confirmation for your MockQube purchase.",
  });

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    `Thanks. Your ${plan.label} pass is active: up to ${plan.monthlyInterviewCap} interviews a month, ${plan.maxMinutesPerInterview} minutes each.`,
    "",
    ...items.map(([k, v]) => `${k}: ${v}`),
    "",
    "Passes last 30 days and do not renew automatically, so you will never be charged again unless you buy another one.",
    "",
    `Start an interview: ${link}`,
    "Need help with this payment? Reply to this email with your order ID.",
  ].join("\n");

  return { subject: `Receipt for your MockQube ${plan.label} pass`, html, text };
}
