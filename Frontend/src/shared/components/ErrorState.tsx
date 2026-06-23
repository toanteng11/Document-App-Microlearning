import { Button } from "./Button";

type ErrorStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function ErrorState({ title, description, actionLabel, onAction }: ErrorStateProps) {
  return (
    <section className="surface-panel surface-panel--danger">
      <p className="eyebrow">Error</p>
      <h1>{title}</h1>
      {description ? <p className="lede">{description}</p> : null}
      {actionLabel && onAction ? <Button onClick={onAction}>{actionLabel}</Button> : null}
    </section>
  );
}
