import crypto from "node:crypto";
import { env } from "../../config/env";
import {
  getBaseCookieOptions,
  getAccessTokenCookieOptions,
  getCsrfCookieOptions,
  getRefreshTokenCookieOptions
} from "../../config/cookies";
import type { GraphQLContext } from "../../graphql/context";

export function setAuthCookies(
  context: GraphQLContext,
  tokens: { accessToken: string; refreshToken: string }
): void {
  context.res.cookie(
    env.ACCESS_TOKEN_COOKIE_NAME,
    tokens.accessToken,
    getAccessTokenCookieOptions()
  );
  context.res.cookie(
    env.REFRESH_TOKEN_COOKIE_NAME,
    tokens.refreshToken,
    getRefreshTokenCookieOptions()
  );

  if (env.CSRF_ENABLED) {
    context.res.cookie(env.CSRF_COOKIE_NAME, crypto.randomBytes(32).toString("base64url"), {
      ...getCsrfCookieOptions(),
      httpOnly: false
    });
  }
}

export function clearAuthCookies(context: GraphQLContext): void {
  context.res.clearCookie(env.ACCESS_TOKEN_COOKIE_NAME, getBaseCookieOptions());
  context.res.clearCookie(env.REFRESH_TOKEN_COOKIE_NAME, getBaseCookieOptions());
  context.res.clearCookie(env.CSRF_COOKIE_NAME, {
    ...getBaseCookieOptions(),
    httpOnly: false
  });
}
