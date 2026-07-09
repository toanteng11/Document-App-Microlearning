import { Suspense, type PropsWithChildren } from "react";
import { useLocation } from "react-router-dom";
import { AppErrorBoundary } from "../shared/components/AppErrorBoundary";
import { LoadingState } from "../shared/components/LoadingState";

type LazyRouteProps = PropsWithChildren<{
  title: string;
}>;

export function LazyRoute({ title, children }: LazyRouteProps) {
  const location = useLocation();

  return (
    <AppErrorBoundary
      resetKey={location.pathname}
      title="This screen could not be loaded"
      description="Please retry this screen or return home."
    >
      <Suspense fallback={<LoadingState title={title} />}>{children}</Suspense>
    </AppErrorBoundary>
  );
}
