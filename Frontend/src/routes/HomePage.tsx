import { Link } from "react-router-dom";
import { Button } from "../shared/components/Button";

export function HomePage() {
  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Sprint 0 foundation</p>
      <h1>Microlearning App</h1>
      <p className="lede">
        The frontend shell is ready for Auth/Profile in Sprint 1 and now includes a dev path for
        the BA mock paid-course checkout flow.
      </p>
      <div className="action-row">
        <Button asChild>
          <Link to="/dev/health">Check GraphQL</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link to="/dev/payment-demo">Try payment demo</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/app">Open app shell</Link>
        </Button>
      </div>
    </section>
  );
}
