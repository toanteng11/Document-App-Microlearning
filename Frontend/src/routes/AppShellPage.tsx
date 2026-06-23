import { useAuth } from "../features/auth/useAuth";

export function AppShellPage() {
  const auth = useAuth();

  return (
    <section className="surface-panel">
      <p className="eyebrow">Workspace</p>
      <h1>App shell</h1>
      <p className="lede">
        Current auth status: <strong>{auth.status}</strong>. This protected shell is ready for the
        next learner, instructor and admin modules.
      </p>
    </section>
  );
}
