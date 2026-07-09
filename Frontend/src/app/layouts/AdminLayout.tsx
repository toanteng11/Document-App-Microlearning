import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";
import { NotificationBadge } from "../../features/notifications/components/NotificationBadge";
import { Button } from "../../shared/components/Button";

export function AdminLayout() {
  const auth = useAuth();

  return (
    <div className="app-frame app-frame--workspace">
      <aside className="sidebar" aria-label="Admin navigation">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="sidebar-nav">
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/users">Users</Link>
          <Link to="/admin/courses">Courses</Link>
          <Link to="/admin/tickets">Tickets</Link>
          <Link to="/admin/audit-logs">Audit logs</Link>
          <Link className="nav-link-with-badge" to="/notifications">
            Notifications
            <NotificationBadge />
          </Link>
          <Link to="/profile">Profile</Link>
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
