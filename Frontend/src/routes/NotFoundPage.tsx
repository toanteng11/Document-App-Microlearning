import { Link } from "react-router-dom";
import { Button } from "../shared/components/Button";

export function NotFoundPage() {
  return (
    <main className="page-shell">
      <section className="surface-panel">
        <p className="eyebrow">404</p>
        <h1>Không tìm thấy trang</h1>
        <p className="lede">Route này chưa thuộc Sprint 0 foundation.</p>
        <Button asChild>
          <Link to="/">Về trang chính</Link>
        </Button>
      </section>
    </main>
  );
}
