import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const refreshTokenSchema = new Schema(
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
    revoked_at: {
      type: Date,
      default: null
    },
    replaced_by: {
      type: Schema.Types.ObjectId,
      ref: "RefreshToken",
      default: null
    },
    created_by_ip: {
      type: String,
      default: null
    },
    user_agent: {
      type: String,
      default: null
    }
  },
  {
    collection: "refresh_tokens",
    timestamps: {
      createdAt: "created_at",
      updatedAt: false
    }
  }
);

refreshTokenSchema.index({ token_hash: 1 }, { unique: true });
refreshTokenSchema.index({ user_id: 1, revoked_at: 1 });
refreshTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export type RefreshTokenModelFields = InferSchemaType<typeof refreshTokenSchema>;

export const RefreshTokenModel: Model<RefreshTokenModelFields> =
  (models.RefreshToken as Model<RefreshTokenModelFields> | undefined) ??
  model<RefreshTokenModelFields>("RefreshToken", refreshTokenSchema);
