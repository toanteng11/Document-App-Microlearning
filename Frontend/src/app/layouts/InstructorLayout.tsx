import { Outlet } from "react-router-dom";

export function InstructorLayout() {
  return (
    <section className="workspace-section">
      <Outlet />
    </section>
  );
}
