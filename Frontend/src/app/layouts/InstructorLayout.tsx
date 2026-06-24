import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";
import { Button } from "../../shared/components/Button";

export function InstructorLayout() {
  const auth = useAuth();

  return (
    <div className="app-frame app-frame--workspace">
      <aside className="sidebar" aria-label="Instructor navigation">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="sidebar-nav">
          <Link to="/instructor">Dashboard</Link>
          <Link to="/instructor/courses">My courses</Link>
          <Link to="/instructor/courses/new">Create course</Link>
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
