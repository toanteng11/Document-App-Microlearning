type LoadingStateProps = {
  title?: string;
};

export function LoadingState({ title = "Loading" }: LoadingStateProps) {
  return (
    <section className="surface-panel" aria-busy="true" aria-live="polite" role="status">
      <p className="eyebrow">Loading</p>
      <h1>{title}</h1>
      <div className="loading-bar" />
    </section>
  );
}
