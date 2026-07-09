import crypto from "node:crypto";
import { env } from "../../config/env";
import type { UserRole } from "../../models/User.model";
import { AuthenticationError, AuthorizationError } from "../../shared/errors";
import type { AuthenticatedContextUser, GraphQLContext } from "../../graphql/context";

export function requireAuth(context: GraphQLContext): AuthenticatedContextUser {
  if (!context.user) {
    throw new AuthenticationError("Bạn cần đăng nhập để thực hiện hành động này");
  }

  requireActiveUser(context.user);
  return context.user;
}

export function requireActiveUser(user: AuthenticatedContextUser): void {
  if (!user.is_active) {
    throw new AuthorizationError("Tài khoản đã bị khóa", {
      domainCode: "ACCOUNT_LOCKED"
    });
  }
}

export function requireRole(user: AuthenticatedContextUser, role: UserRole): void {
  if (!user.roles.includes(role)) {
    throw new AuthorizationError("Bạn không có quyền thực hiện hành động này");
  }
}

export function requireAnyRole(user: AuthenticatedContextUser, roles: UserRole[]): void {
  if (!roles.some((role) => user.roles.includes(role))) {
    throw new AuthorizationError("Bạn không có quyền thực hiện hành động này");
  }
}

export function requireCsrf(context: GraphQLContext): void {
  if (!env.CSRF_ENABLED || context.auth.mode !== "cookie") {
    return;
  }

  const cookieToken = context.req.cookies?.[env.CSRF_COOKIE_NAME];
  const headerToken = context.req.get("x-csrf-token");

  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string" ||
    cookieToken.length === 0 ||
    headerToken.length === 0 ||
    cookieToken.length !== headerToken.length ||
    !crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))
  ) {
    throw new AuthorizationError("CSRF token không hợp lệ", {
      domainCode: "CSRF_INVALID"
    });
  }
}
