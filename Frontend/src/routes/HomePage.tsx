import { Link } from "react-router-dom";
import { Button } from "../shared/components/Button";

export function HomePage() {
  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Microlearning</p>
      <h1>Microlearning App</h1>
      <p className="lede">Đăng nhập, cập nhật hồ sơ và kiểm tra các luồng nền tảng của hệ thống.</p>
      <div className="action-row">
        <Button asChild>
          <Link to="/login">Đăng nhập</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link to="/register">Đăng ký</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/dev/health">Check GraphQL</Link>
        </Button>
      </div>
    </section>
  );
}
