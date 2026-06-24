import { Link, Outlet } from "react-router-dom";

export function PublicLayout() {
  return (
    <div className="app-frame">
      <header className="topbar">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="topbar-nav" aria-label="Public navigation">
          <Link to="/courses">Courses</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/dev/health">Dev health</Link>
          <Link to="/dev/payment-demo">Payment demo</Link>
          <Link to="/profile">Profile</Link>
        </nav>
      </header>
      <main className="page-shell">
        <Outlet />
      </main>
    </div>
  );
}
