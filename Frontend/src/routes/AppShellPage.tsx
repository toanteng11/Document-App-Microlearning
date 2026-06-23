import { useAuth } from "../features/auth/useAuth";

export function AppShellPage() {
  const auth = useAuth();

  return (
    <section className="surface-panel">
      <p className="eyebrow">Workspace</p>
      <h1>App shell</h1>
      <p className="lede">
        Current auth status: <strong>{auth.status}</strong>. Sprint 1 will replace this placeholder
        with a real session.
      </p>
    </section>
  );
}
