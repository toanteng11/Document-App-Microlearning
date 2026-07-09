import { Link, Outlet } from "react-router-dom";
import { Button } from "../../shared/components/Button";
import { useAuth } from "../../features/auth/useAuth";
import { UnreadMessageBadge } from "../../features/messaging/components/UnreadMessageBadge";
import { NotificationBadge } from "../../features/notifications/components/NotificationBadge";

export function AppLayout() {
  const auth = useAuth();

  return (
    <div className="app-frame app-frame--workspace">
      <aside className="sidebar" aria-label="Workspace navigation">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="sidebar-nav">
          {auth.user?.roles.includes("learner") ? (
            <>
              <Link to="/learn">Learn</Link>
              <Link to="/learn/courses">My courses</Link>
              <Link className="nav-link-with-badge" to="/learn/messages">
                Messages
                <UnreadMessageBadge />
              </Link>
            </>
          ) : auth.user?.roles.includes("admin") ? (
            <>
              <Link to="/admin">Admin</Link>
              <Link to="/admin/tickets">Tickets</Link>
            </>
          ) : (
            <Link to="/app">Dashboard</Link>
          )}
          <Link to="/support/my">Support tickets</Link>
          <Link to="/support/new">New support ticket</Link>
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
