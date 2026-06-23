import { Link, Outlet } from "react-router-dom";
import { Button } from "../../shared/components/Button";
import { useAuth } from "../../features/auth/useAuth";

export function AppLayout() {
  const auth = useAuth();

  return (
    <div className="app-frame app-frame--workspace">
      <aside className="sidebar" aria-label="Workspace navigation">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="sidebar-nav">
          <Link to="/app">Dashboard</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/dev/payment-demo">Payment demo</Link>
        </nav>
        {auth.user ? (
          <div className="sidebar-account">
            <span>{auth.user.full_name}</span>
            <small>{auth.user.email}</small>
            <Button variant="secondary" onClick={() => void auth.logout()}>
              Logout
            </Button>
          </div>
        ) : null}
      </aside>
      <main className="workspace-shell">
        <Outlet />
      </main>
    </div>
  );
}
