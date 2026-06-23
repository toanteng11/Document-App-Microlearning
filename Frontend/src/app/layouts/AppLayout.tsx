import { Link, Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <div className="app-frame app-frame--workspace">
      <aside className="sidebar" aria-label="Workspace navigation">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="sidebar-nav">
          <Link to="/app">Dashboard</Link>
          <Link to="/dev/payment-demo">Payment demo</Link>
          <span>Auth/Profile starts in Sprint 1</span>
        </nav>
      </aside>
      <main className="workspace-shell">
        <Outlet />
      </main>
    </div>
  );
}
