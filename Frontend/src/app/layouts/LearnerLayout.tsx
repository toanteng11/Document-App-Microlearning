import { Outlet } from "react-router-dom";

export function LearnerLayout() {
  return (
    <section className="workspace-section">
      <Outlet />
    </section>
  );
}
