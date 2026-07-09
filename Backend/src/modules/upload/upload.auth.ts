import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../../config/env";
import { UserModel } from "../../models/User.model";
import { AuthenticationError, AuthorizationError } from "../../shared/errors";
import { getRequestId } from "../../shared/utils/request";
import { toContextRoles } from "../auth/auth.service";
import { verifyAccessToken } from "../auth/token.service";
import type { UploadRequestContext } from "./upload.types";

export type UploadAuthenticatedRequest = Request & {
  uploadContext?: UploadRequestContext;
};

function getBearerToken(req: Request): string | null {
  const authorization = req.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length).trim() || null;
}

function getCookieAccessToken(req: Request): string | null {
  const token = req.cookies?.[env.ACCESS_TOKEN_COOKIE_NAME];
  return typeof token === "string" && token.length > 0 ? token : null;
}

export async function authenticateUploadRequest(
  req: UploadAuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookieToken = getCookieAccessToken(req);
    const bearerToken = cookieToken ? null : getBearerToken(req);
    const rawToken = cookieToken ?? bearerToken;

    if (!rawToken) {
      throw new AuthenticationError("Authentication is required for upload.");
    }

    const claims = verifyAccessToken(rawToken);
    const user = await UserModel.findById(claims.sub);

    if (!user) {
      throw new AuthenticationError("Authenticated user was not found.");
    }

    if (!user.is_active) {
      throw new AuthorizationError("Account is locked.", {
        domainCode: "ACCOUNT_LOCKED"
      });
    }

    const roles = toContextRoles(user.roles);

    req.uploadContext = {
      requestId: getRequestId(req),
      ip: req.ip ?? req.socket.remoteAddress,
      userAgent: req.get("user-agent"),
      authMode: cookieToken ? "cookie" : "bearer",
      actor: {
        _id: String(user._id),
        roles,
        is_active: user.is_active
      }
    };
    res.locals.userId = String(user._id);
    res.locals.userRoles = roles;

    next();
  } catch (error) {
    next(error);
  }
}

export function requireUploadCsrf(
  req: UploadAuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  try {
    if (!env.CSRF_ENABLED || req.uploadContext?.authMode !== "cookie") {
      next();
      return;
    }

    const cookieToken = req.cookies?.[env.CSRF_COOKIE_NAME];
    const headerToken = req.get("x-csrf-token");

    if (
      typeof cookieToken !== "string" ||
      typeof headerToken !== "string" ||
      cookieToken.length === 0 ||
      headerToken.length === 0 ||
      cookieToken.length !== headerToken.length ||
      !crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))
    ) {
      throw new AuthorizationError("CSRF token is invalid.", {
        domainCode: "CSRF_INVALID"
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}
