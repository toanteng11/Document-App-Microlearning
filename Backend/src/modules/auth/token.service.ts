import crypto from "node:crypto";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { Types } from "mongoose";
import { env } from "../../config/env";
import { RefreshTokenModel } from "../../models/RefreshToken.model";
import type { UserDocument, UserRole } from "../../models/User.model";
import { AuthenticationError } from "../../shared/errors";

type AccessTokenClaims = JwtPayload & {
  sub: string;
  email: string;
  roles: UserRole[];
  is_active: boolean;
  type: "access";
};

type RefreshTokenClaims = JwtPayload & {
  sub: string;
  type: "refresh";
};

export type IssuedRefreshToken = {
  rawToken: string;
  recordId: Types.ObjectId;
  expiresAt: Date;
};

function assertJwtPayload(value: string | JwtPayload): asserts value is JwtPayload {
  if (typeof value === "string") {
    throw new AuthenticationError("Token không hợp lệ");
  }
}

function verifyJwt(rawToken: string, secret: string, message: string): JwtPayload {
  try {
    const decoded = jwt.verify(rawToken, secret);
    assertJwtPayload(decoded);
    return decoded;
  } catch (_error) {
    throw new AuthenticationError(message);
  }
}

export function hashRefreshToken(rawToken: string): string {
  return crypto.createHmac("sha256", env.JWT_REFRESH_SECRET).update(rawToken).digest("hex");
}

export function issueAccessToken(user: UserDocument): string {
  return jwt.sign(
    {
      email: user.email,
      roles: user.roles,
      is_active: user.is_active,
      type: "access"
    },
    env.JWT_ACCESS_SECRET,
    {
      subject: String(user._id),
      expiresIn: env.JWT_ACCESS_TTL_MINUTES * 60
    }
  );
}

export async function issueRefreshToken(
  user: UserDocument,
  context: { ip?: string; userAgent?: string }
): Promise<IssuedRefreshToken> {
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);
  const rawToken = jwt.sign(
    {
      jti: crypto.randomUUID(),
      type: "refresh"
    },
    env.JWT_REFRESH_SECRET,
    {
      subject: String(user._id),
      expiresIn: env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60
    }
  );
  const tokenHash = hashRefreshToken(rawToken);
  const record = await RefreshTokenModel.create({
    user_id: user._id,
    token_hash: tokenHash,
    expires_at: expiresAt,
    created_by_ip: context.ip,
    user_agent: context.userAgent
  });

  return {
    rawToken,
    recordId: record._id,
    expiresAt
  };
}

export function verifyAccessToken(rawToken: string): AccessTokenClaims {
  const decoded = verifyJwt(rawToken, env.JWT_ACCESS_SECRET, "Token không hợp lệ");

  if (decoded.type !== "access" || !decoded.sub) {
    throw new AuthenticationError("Token không hợp lệ");
  }

  return decoded as AccessTokenClaims;
}

export function verifyRefreshToken(rawToken: string): RefreshTokenClaims {
  const decoded = verifyJwt(rawToken, env.JWT_REFRESH_SECRET, "Phiên đăng nhập đã hết hạn");

  if (decoded.type !== "refresh" || !decoded.sub) {
    throw new AuthenticationError("Refresh token không hợp lệ");
  }

  return decoded as RefreshTokenClaims;
}

export async function findActiveRefreshToken(rawToken: string, now: Date) {
  const tokenHash = hashRefreshToken(rawToken);
  const tokenRecord = await RefreshTokenModel.findOne({ token_hash: tokenHash });

  if (!tokenRecord || tokenRecord.revoked_at || tokenRecord.expires_at <= now) {
    throw new AuthenticationError("Phiên đăng nhập đã hết hạn");
  }

  return tokenRecord;
}

export async function revokeRefreshToken(rawToken: string, now: Date): Promise<void> {
  const tokenHash = hashRefreshToken(rawToken);

  await RefreshTokenModel.updateOne(
    {
      token_hash: tokenHash,
      revoked_at: null
    },
    {
      $set: {
        revoked_at: now
      }
    }
  );
}

export async function revokeAllRefreshTokens(
  userId: string | Types.ObjectId,
  now: Date
): Promise<void> {
  await RefreshTokenModel.updateMany(
    {
      user_id: userId,
      revoked_at: null
    },
    {
      $set: {
        revoked_at: now
      }
    }
  );
}
