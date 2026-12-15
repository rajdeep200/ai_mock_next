// models/EmailSuppression.ts
// Addresses we must not email. One row per address (lowercase).
//   unsubscribed: asked to stop marketing email. Transactional email (receipts, reminders about their own pass) still goes out.
//   bounced / complained: the address is dead or marked us as spam. We send nothing more to it, of any kind.
import { Schema, models, model, Document } from "mongoose";

export type SuppressionReason = "unsubscribed" | "bounced" | "complained";

export interface IEmailSuppression extends Document {
  email: string;
  reason: SuppressionReason;
  source: string; // "unsubscribe-link", "provider-webhook" ...: kept generic so the provider can change
  createdAt: Date;
  updatedAt: Date;
}

const EmailSuppressionSchema = new Schema<IEmailSuppression>(
  {
    email: { type: String, required: true, unique: true },
    reason: { type: String, enum: ["unsubscribed", "bounced", "complained"], required: true },
    source: { type: String, default: "" },
  },
  { timestamps: true }
);

export const EmailSuppression = models.EmailSuppression || model<IEmailSuppression>("EmailSuppression", EmailSuppressionSchema);
