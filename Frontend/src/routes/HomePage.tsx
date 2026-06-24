import { Link } from "react-router-dom";
import { Button } from "../shared/components/Button";

export function HomePage() {
  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Microlearning</p>
      <h1>Microlearning App</h1>
      <p className="lede">
        Start from the course catalog, sign in to manage your profile, or open the dev health checks
        for the current sprint.
      </p>
      <div className="action-row">
        <Button asChild>
          <Link to="/courses">Browse courses</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link to="/login">Login</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link to="/register">Register</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/dev/health">Check GraphQL</Link>
        </Button>
      </div>
    </section>
  );
}
