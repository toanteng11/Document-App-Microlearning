import { Link } from "react-router-dom";
import { Button } from "./Button";

type ErrorStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
};

export function ErrorState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  secondaryActionHref
}: ErrorStateProps) {
  return (
    <section className="surface-panel surface-panel--danger" aria-live="assertive" role="alert">
      <p className="eyebrow">Error</p>
      <h1>{title}</h1>
      {description ? <p className="lede">{description}</p> : null}
      {actionLabel && onAction ? (
        <div className="form-actions">
          <Button onClick={onAction}>{actionLabel}</Button>
          {secondaryActionLabel && secondaryActionHref ? (
            <Button asChild variant="secondary">
              <Link to={secondaryActionHref}>{secondaryActionLabel}</Link>
            </Button>
          ) : null}
        </div>
      ) : secondaryActionLabel && secondaryActionHref ? (
        <div className="form-actions">
          <Button asChild variant="secondary">
            <Link to={secondaryActionHref}>{secondaryActionLabel}</Link>
          </Button>
        </div>
      ) : null}
    </section>
  );
}
