import type { CookieOptions } from "express";
import { env } from "./env";

export function getBaseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax",
    domain: env.COOKIE_DOMAIN
  };
}
