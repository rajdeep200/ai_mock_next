// models/EmailLog.ts
// One row per email we decided to send. The unique (userId, type, refId) key is what makes sending
// "exactly once": the sender claims the key first, and a repeat (retried webhook, double poll) finds it taken.
import mongoose, { Schema, Document, models, model } from "mongoose";

export type EmailType = "welcome" | "receipt" | "payment_failed" | "trial_started" | "pass_ending" | "trial_ending" | "nudge_first" | "nudge_back" | "referral_reward" | "contact" | "ops_alert";

export interface IEmailLog extends Document {
  userId: string;      // Clerk userId, or "contact" / "system" for emails that have no user
  type: EmailType;
  refId: string;       // what the email is about: an order id, an invite id, a month ...
  to: string;
  status: "claimed" | "sent" | "failed";
  attempts: number;
  providerId?: string; // the provider's message id (kept generic so the provider can change)
  error?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EmailLogSchema = new Schema<IEmailLog>(
  {
    userId: { type: String, required: true },
    type: { type: String, required: true },
    refId: { type: String, required: true },
    to: { type: String, required: true },
    status: { type: String, enum: ["claimed", "sent", "failed"], default: "claimed" },
    attempts: { type: Number, default: 1 },
    providerId: { type: String },
    error: { type: String },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

EmailLogSchema.index({ userId: 1, type: 1, refId: 1 }, { unique: true });
EmailLogSchema.index({ type: 1, createdAt: -1 });

export const EmailLog = models.EmailLog || model<IEmailLog>("EmailLog", EmailLogSchema);
