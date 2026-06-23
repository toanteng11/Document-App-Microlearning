import type { CookieOptions } from "express";
import { env } from "./env";

export function getBaseCookieOptions(options?: Partial<CookieOptions>): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax",
    domain: env.COOKIE_DOMAIN,
    ...options
  };
}

export function getAccessTokenCookieOptions(): CookieOptions {
  return getBaseCookieOptions({
    maxAge: env.JWT_ACCESS_TTL_MINUTES * 60 * 1000
  });
}

export function getRefreshTokenCookieOptions(): CookieOptions {
  return getBaseCookieOptions({
    maxAge: env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000
  });
}

export function getCsrfCookieOptions(): CookieOptions {
  return getBaseCookieOptions({
    httpOnly: false,
    maxAge: env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000
  });
}
