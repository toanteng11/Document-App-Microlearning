import type { Request, Response } from "express";
import { env } from "../config/env";
import { verifyAccessToken } from "../modules/auth/token.service";
import { toContextRoles } from "../modules/auth/auth.service";
import { UserModel, type UserRole } from "../models/User.model";
import { getRequestId } from "../shared/utils/request";

export type AuthenticatedContextUser = {
  _id: string;
  email: string;
  roles: UserRole[];
  is_active: boolean;
};

export type AuthContextUser = AuthenticatedContextUser | null;

export type GraphQLContext = {
  requestId: string;
  user: AuthContextUser;
  auth: {
    mode: "anonymous" | "cookie" | "bearer";
  };
  loaders: Record<string, never>;
  ip: string;
  userAgent: string | undefined;
  now: Date;
  req: Request;
  res: Response;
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

async function resolveCurrentUser(rawToken: string): Promise<AuthenticatedContextUser | null> {
  const claims = verifyAccessToken(rawToken);
  const user = await UserModel.findById(claims.sub);

  if (!user) {
    return null;
  }

  return {
    _id: String(user._id),
    email: user.email,
    roles: toContextRoles(user.roles),
    is_active: user.is_active
  };
}

export async function createGraphQLContext({
  req,
  res
}: {
  req: Request;
  res: Response;
}): Promise<GraphQLContext> {
  const cookieToken = getCookieAccessToken(req);
  const bearerToken = cookieToken ? null : getBearerToken(req);
  const mode = cookieToken ? "cookie" : bearerToken ? "bearer" : "anonymous";
  let user: AuthContextUser = null;

  if (cookieToken || bearerToken) {
    try {
      user = await resolveCurrentUser(cookieToken ?? bearerToken ?? "");
    } catch (_error) {
      user = null;
    }
  }

  return {
    requestId: getRequestId(req),
    user,
    auth: {
      mode
    },
    loaders: {},
    ip: req.ip ?? req.socket.remoteAddress ?? "unknown",
    userAgent: req.get("user-agent"),
    now: new Date(),
    req,
    res
  };
}
