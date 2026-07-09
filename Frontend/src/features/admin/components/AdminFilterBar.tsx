import type { PropsWithChildren } from "react";

export function AdminFilterBar({ children }: PropsWithChildren) {
  return <section className="filter-bar admin-filter-bar">{children}</section>;
}

