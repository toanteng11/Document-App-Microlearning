import crypto from "node:crypto";
import type { Types } from "mongoose";
import { env } from "../../config/env";
import { PasswordResetTokenModel } from "../../models/PasswordResetToken.model";
import { ValidationError } from "../../shared/errors";

export function hashPasswordResetToken(rawToken: string): string {
  return crypto.createHmac("sha256", env.RESET_TOKEN_SECRET).update(rawToken).digest("hex");
}

export async function createPasswordResetToken(
  userId: Types.ObjectId,
  context: { ip?: string; userAgent?: string; now: Date }
): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(context.now.getTime() + env.PASSWORD_RESET_TTL_MINUTES * 60 * 1000);

  await PasswordResetTokenModel.create({
    user_id: userId,
    token_hash: hashPasswordResetToken(rawToken),
    expires_at: expiresAt,
    requested_by_ip: context.ip,
    user_agent: context.userAgent
  });

  return rawToken;
}

export async function findUsablePasswordResetToken(rawToken: string, now: Date) {
  const tokenRecord = await PasswordResetTokenModel.findOne({
    token_hash: hashPasswordResetToken(rawToken)
  });

  if (!tokenRecord || tokenRecord.used_at || tokenRecord.expires_at <= now) {
    throw new ValidationError("Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn", {
      field: "token"
    });
  }

  return tokenRecord;
}
