import { Link, Outlet } from "react-router-dom";

export function PublicLayout() {
  return (
    <div className="app-frame">
      <header className="topbar">
        <Link className="brand-link" to="/">
          Microlearning
        </Link>
        <nav className="topbar-nav" aria-label="Public navigation">
          <Link to="/dev/health">Dev health</Link>
          <Link to="/dev/payment-demo">Payment demo</Link>
          <Link to="/app">App shell</Link>
        </nav>
      </header>
      <main className="page-shell">
        <Outlet />
      </main>
    </div>
  );
}
