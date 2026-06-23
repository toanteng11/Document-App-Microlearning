import { Outlet } from "react-router-dom";

export function AdminLayout() {
  return (
    <section className="workspace-section">
      <Outlet />
    </section>
  );
}
