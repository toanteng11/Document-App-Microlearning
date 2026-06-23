import { Types } from "mongoose";
import { env } from "../../config/env";
import { UserModel, type UserDocument, type UserRole } from "../../models/User.model";
import { PasswordResetTokenModel } from "../../models/PasswordResetToken.model";
import { RefreshTokenModel } from "../../models/RefreshToken.model";
import { emailService } from "../../services/email.service";
import {
  AuthenticationError,
  AuthorizationError,
  ConflictError,
  ValidationError
} from "../../shared/errors";
import type { GraphQLContext } from "../../graphql/context";
import { clearAuthCookies, setAuthCookies } from "./auth.cookies";
import { requireAuth, requireCsrf } from "./auth.guards";
import type { AuthPayload, LoginInput, RegisterInput, SuccessResponse } from "./auth.types";
import {
  normalizeEmail,
  normalizeFullName,
  validatePasswordPolicy,
  validateRequiredPassword
} from "./auth.validation";
import { hashPassword, verifyPassword } from "./password.service";
import { createPasswordResetToken, findUsablePasswordResetToken } from "./reset-token.service";
import {
  findActiveRefreshToken,
  issueAccessToken,
  issueRefreshToken,
  revokeAllRefreshTokens,
  revokeRefreshToken,
  verifyRefreshToken
} from "./token.service";

const PASSWORD_RESET_SAFE_MESSAGE = "Nếu email hợp lệ, hướng dẫn đặt lại mật khẩu đã được gửi.";

function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(
    error &&
    typeof error === "object" &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

function getRefreshTokenFromContext(context: GraphQLContext): string | null {
  const token = context.req.cookies?.[env.REFRESH_TOKEN_COOKIE_NAME];
  return typeof token === "string" && token.length > 0 ? token : null;
}

function assertActiveUser(user: UserDocument): void {
  if (!user.is_active) {
    throw new AuthorizationError("Tài khoản đã bị khóa", {
      domainCode: "ACCOUNT_LOCKED"
    });
  }
}

async function createSession(user: UserDocument, context: GraphQLContext): Promise<AuthPayload> {
  const accessToken = issueAccessToken(user);
  const refreshToken = await issueRefreshToken(user, {
    ip: context.ip,
    userAgent: context.userAgent
  });

  setAuthCookies(context, {
    accessToken,
    refreshToken: refreshToken.rawToken
  });

  return {
    user,
    accessToken
  };
}

export async function register(
  input: RegisterInput,
  context: GraphQLContext
): Promise<AuthPayload> {
  const fullName = normalizeFullName(input.full_name);
  const email = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);

  try {
    const user = (await UserModel.create({
      full_name: fullName,
      email,
      password_hash: passwordHash,
      roles: ["learner"],
      is_active: true
    })) as UserDocument;

    return createSession(user, context);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ConflictError("Email đã được sử dụng", { field: "email" });
    }

    throw error;
  }
}

export async function login(input: LoginInput, context: GraphQLContext): Promise<AuthPayload> {
  const email = normalizeEmail(input.email);
  validateRequiredPassword(input.password);

  const user = (await UserModel.findOne({ email }).select("+password_hash")) as
    | (UserDocument & { password_hash: string })
    | null;

  if (!user) {
    throw new AuthenticationError("Email hoặc mật khẩu không đúng");
  }

  const passwordMatches = await verifyPassword(input.password, user.password_hash);

  if (!passwordMatches) {
    throw new AuthenticationError("Email hoặc mật khẩu không đúng");
  }

  assertActiveUser(user);
  return createSession(user, context);
}

export async function logout(context: GraphQLContext): Promise<SuccessResponse> {
  const rawRefreshToken = getRefreshTokenFromContext(context);

  if (rawRefreshToken) {
    await revokeRefreshToken(rawRefreshToken, context.now);
  }

  clearAuthCookies(context);
  return {
    success: true,
    message: "Đăng xuất thành công"
  };
}

export async function refreshToken(context: GraphQLContext): Promise<{ accessToken: string }> {
  const rawRefreshToken = getRefreshTokenFromContext(context);

  if (!rawRefreshToken) {
    throw new AuthenticationError("Phiên đăng nhập đã hết hạn");
  }

  const claims = verifyRefreshToken(rawRefreshToken);
  const tokenRecord = await findActiveRefreshToken(rawRefreshToken, context.now);

  if (String(tokenRecord.user_id) !== claims.sub) {
    throw new AuthenticationError("Refresh token không hợp lệ");
  }

  const user = (await UserModel.findById(claims.sub)) as UserDocument | null;

  if (!user) {
    throw new AuthenticationError("Người dùng không tồn tại");
  }

  assertActiveUser(user);

  const accessToken = issueAccessToken(user);
  let nextRefreshToken = rawRefreshToken;

  if (env.REFRESH_TOKEN_ROTATION_ENABLED) {
    const issuedRefreshToken = await issueRefreshToken(user, {
      ip: context.ip,
      userAgent: context.userAgent
    });

    await RefreshTokenModel.updateOne(
      { _id: tokenRecord._id },
      {
        $set: {
          revoked_at: context.now,
          replaced_by: issuedRefreshToken.recordId
        }
      }
    );
    nextRefreshToken = issuedRefreshToken.rawToken;
  }

  setAuthCookies(context, {
    accessToken,
    refreshToken: nextRefreshToken
  });

  return { accessToken };
}

export async function forgotPassword(
  emailInput: string,
  context: GraphQLContext
): Promise<SuccessResponse> {
  const email = normalizeEmail(emailInput);
  const user = (await UserModel.findOne({ email })) as UserDocument | null;

  if (user?.is_active) {
    const rawResetToken = await createPasswordResetToken(user._id, {
      ip: context.ip,
      userAgent: context.userAgent,
      now: context.now
    });
    const resetLink = `${env.APP_BASE_URL}/reset-password?token=${encodeURIComponent(
      rawResetToken
    )}`;

    await emailService.send({
      to: user.email,
      subject: "Đặt lại mật khẩu Microlearning",
      text: `Mở liên kết sau để đặt lại mật khẩu: ${resetLink}`,
      html: `<p>Mở liên kết sau để đặt lại mật khẩu:</p><p><a href="${resetLink}">${resetLink}</a></p>`
    });
  }

  return {
    success: true,
    message: PASSWORD_RESET_SAFE_MESSAGE
  };
}

export async function resetPassword(
  args: { token: string; newPassword: string },
  context: GraphQLContext
): Promise<SuccessResponse> {
  if (!args.token) {
    throw new ValidationError("Token đặt lại mật khẩu không hợp lệ", { field: "token" });
  }

  validatePasswordPolicy(args.newPassword, "newPassword");

  const tokenRecord = await findUsablePasswordResetToken(args.token, context.now);
  const user = (await UserModel.findById(tokenRecord.user_id).select("+password_hash")) as
    | (UserDocument & { password_hash: string })
    | null;

  if (!user) {
    throw new ValidationError("Token đặt lại mật khẩu không hợp lệ", { field: "token" });
  }

  assertActiveUser(user);

  user.password_hash = await hashPassword(args.newPassword);
  await user.save();

  await PasswordResetTokenModel.updateOne(
    {
      _id: tokenRecord._id,
      used_at: null
    },
    {
      $set: {
        used_at: context.now
      }
    }
  );
  await revokeAllRefreshTokens(user._id, context.now);
  clearAuthCookies(context);

  return {
    success: true,
    message: "Đặt lại mật khẩu thành công"
  };
}

export async function changePassword(
  args: { currentPassword: string; newPassword: string },
  context: GraphQLContext
): Promise<SuccessResponse> {
  const currentUser = requireAuth(context);
  requireCsrf(context);
  validateRequiredPassword(args.currentPassword, "currentPassword");
  validatePasswordPolicy(args.newPassword, "newPassword");

  const user = (await UserModel.findById(currentUser._id).select("+password_hash")) as
    | (UserDocument & { password_hash: string })
    | null;

  if (!user) {
    throw new AuthenticationError("Người dùng không tồn tại");
  }

  const passwordMatches = await verifyPassword(args.currentPassword, user.password_hash);

  if (!passwordMatches) {
    throw new AuthenticationError("Mật khẩu hiện tại không đúng");
  }

  user.password_hash = await hashPassword(args.newPassword);
  await user.save();
  await revokeAllRefreshTokens(user._id, context.now);
  clearAuthCookies(context);

  return {
    success: true,
    message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại."
  };
}

export function toContextRoles(roles: string[]): UserRole[] {
  return roles.filter((role): role is UserRole =>
    ["admin", "instructor", "learner"].includes(role)
  );
}

export function isValidObjectId(value: string): boolean {
  return Types.ObjectId.isValid(value);
}
