import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const PAYMENT_SESSION_STATUSES = ["pending", "paid", "expired", "cancelled"] as const;
export type PaymentSessionStatus = (typeof PAYMENT_SESSION_STATUSES)[number];

const paymentSessionSchema = new Schema(
  {
    learner_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    course_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Course"
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      default: "VND",
      trim: true,
      uppercase: true
    },
    status: {
      type: String,
      required: true,
      enum: PAYMENT_SESSION_STATUSES,
      default: "pending"
    },
    expires_at: {
      type: Date,
      required: true
    },
    paid_at: {
      type: Date,
      default: null
    },
    enrollment_id: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      default: null
    }
  },
  {
    collection: "payment_sessions",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

paymentSessionSchema.index({ learner_id: 1, course_id: 1, status: 1, created_at: -1 });
paymentSessionSchema.index({ expires_at: 1 });
paymentSessionSchema.index({ enrollment_id: 1 });

export type PaymentSessionModelFields = InferSchemaType<typeof paymentSessionSchema>;
export type PaymentSessionDocument = HydratedDocument<PaymentSessionModelFields>;

export const PaymentSessionModel: Model<PaymentSessionModelFields> =
  (models.PaymentSession as Model<PaymentSessionModelFields> | undefined) ??
  model<PaymentSessionModelFields>("PaymentSession", paymentSessionSchema);
