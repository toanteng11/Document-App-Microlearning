import type { AuthUser } from "../../features/auth/auth.types";

export function isSafeInternalPath(value: string | null | undefined): value is string {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export function getDashboardPath(user: AuthUser): string {
  if (user.roles.includes("admin")) {
    return "/admin";
  }

  if (user.roles.includes("instructor")) {
    return "/instructor";
  }

  return "/profile";
}

export function getPostAuthRedirect(user: AuthUser, next?: string | null): string {
  if (isSafeInternalPath(next)) {
    return next;
  }

  return getDashboardPath(user);
}
