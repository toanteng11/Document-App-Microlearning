import type { InputHTMLAttributes } from "react";

type PasswordFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function PasswordField({ label, error, id, ...props }: PasswordFieldProps) {
  const inputId = id ?? "password";

  return (
    <label className="form-field" htmlFor={inputId}>
      <span>{label}</span>
      <input id={inputId} type="password" aria-invalid={Boolean(error)} {...props} />
      <span className="field-error">{error ?? ""}</span>
    </label>
  );
}
