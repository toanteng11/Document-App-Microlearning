import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const passwordResetTokenSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    token_hash: {
      type: String,
      required: true,
      select: false
    },
    expires_at: {
      type: Date,
      required: true
    },
    used_at: {
      type: Date,
      default: null
    },
    requested_by_ip: {
      type: String,
      default: null
    },
    user_agent: {
      type: String,
      default: null
    }
  },
  {
    collection: "password_reset_tokens",
    timestamps: {
      createdAt: "created_at",
      updatedAt: false
    }
  }
);

passwordResetTokenSchema.index({ token_hash: 1 }, { unique: true });
passwordResetTokenSchema.index({ user_id: 1, used_at: 1, created_at: -1 });
passwordResetTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export type PasswordResetTokenModelFields = InferSchemaType<typeof passwordResetTokenSchema>;

export const PasswordResetTokenModel: Model<PasswordResetTokenModelFields> =
  (models.PasswordResetToken as Model<PasswordResetTokenModelFields> | undefined) ??
  model<PasswordResetTokenModelFields>("PasswordResetToken", passwordResetTokenSchema);
