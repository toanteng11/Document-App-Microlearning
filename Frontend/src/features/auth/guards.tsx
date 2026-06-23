import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoadingState } from "../../shared/components/LoadingState";
import { getPostAuthRedirect } from "../../shared/lib/routeRedirect";
import type { UserRole } from "./auth.types";
import { useAuth } from "./useAuth";

export function PublicOnlyRoute({ children }: PropsWithChildren) {
  const auth = useAuth();
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  if (auth.status === "loading") {
    return <LoadingState title="Đang kiểm tra phiên đăng nhập" />;
  }

  if (auth.status === "authenticated" && auth.user) {
    return <Navigate to={getPostAuthRedirect(auth.user, params.get("next"))} replace />;
  }

  return <>{children}</>;
}

export function RequireAuth({ children }: PropsWithChildren) {
  const auth = useAuth();
  const location = useLocation();
  const next = `${location.pathname}${location.search}`;

  if (auth.status === "loading") {
    return <LoadingState title="Đang kiểm tra quyền truy cập" />;
  }

  if (auth.status === "anonymous") {
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  return <>{children}</>;
}

export function RequireRole({
  roles,
  children
}: PropsWithChildren<{
  roles: UserRole[];
}>) {
  const auth = useAuth();

  if (auth.status === "loading") {
    return <LoadingState title="Đang kiểm tra quyền truy cập" />;
  }

  if (!auth.user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.some((role) => auth.user?.roles.includes(role))) {
    return (
      <section className="surface-panel surface-panel--danger">
        <p className="eyebrow">403</p>
        <h1>Không có quyền truy cập</h1>
        <p className="lede">Tài khoản hiện tại không có quyền mở màn hình này.</p>
      </section>
    );
  }

  return <>{children}</>;
}
