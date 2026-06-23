import type { AuthUser } from "../../features/auth/auth.types";

const implementedDashboardFallback = "/profile";

export function isSafeInternalPath(value: string | null | undefined): value is string {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export function getDashboardPath(_user: AuthUser): string {
  return implementedDashboardFallback;
}

export function getPostAuthRedirect(user: AuthUser, next?: string | null): string {
  if (isSafeInternalPath(next)) {
    return next;
  }

  return getDashboardPath(user);
}
