// models/Referral.ts
// One row per referred friend. The unique index on referredId is what locks the first referrer and
// makes "rewarded once per friend" true even with retries or two requests at the same moment.
import { Schema, model, models, Document } from "mongoose";

export type ReferralStatus = "attached" | "qualified" | "rewarded" | "rejected";

export interface IReferral extends Document {
  referrerId: string;       // Clerk id of the person who shared the link
  referredId: string;       // Clerk id of the friend (unique)
  code: string;             // the code the friend arrived with
  status: ReferralStatus;   // attached -> qualified (first scored interview) -> rewarded; rejected = never pays
  rejectReason?: string;    // self | duplicate_email | cap | revoked
  referredEmailNorm: string;
  friendGrantedAt?: Date;   // when the friend's 7 days were applied
  qualifiedAt?: Date;
  qualifyingSessionId?: string;
  rewardedAt?: Date;
  daysApplied?: number;     // 0 when the referrer's plan was hand-granted (nothing to extend)
  createdAt: Date;
  updatedAt: Date;
}

const ReferralSchema = new Schema<IReferral>(
  {
    referrerId: { type: String, required: true, index: true },
    referredId: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    status: { type: String, enum: ["attached", "qualified", "rewarded", "rejected"], default: "attached", index: true },
    rejectReason: { type: String },
    referredEmailNorm: { type: String, required: true, index: true },
    friendGrantedAt: { type: Date },
    qualifiedAt: { type: Date },
    qualifyingSessionId: { type: String },
    rewardedAt: { type: Date },
    daysApplied: { type: Number },
  },
  { timestamps: true }
);

export const Referral = models.Referral || model<IReferral>("Referral", ReferralSchema);
