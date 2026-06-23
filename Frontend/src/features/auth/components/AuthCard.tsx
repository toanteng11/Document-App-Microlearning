import type { PropsWithChildren } from "react";

type AuthCardProps = PropsWithChildren<{
  eyebrow: string;
  title: string;
  description?: string;
}>;

export function AuthCard({ eyebrow, title, description, children }: AuthCardProps) {
  return (
    <section className="auth-card">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description ? <p className="lede">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
