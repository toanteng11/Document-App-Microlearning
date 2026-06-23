import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type BaseProps = {
  label: string;
  error?: string;
};

type InputProps = BaseProps &
  InputHTMLAttributes<HTMLInputElement> & {
    multiline?: false;
  };

type TextareaProps = BaseProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    multiline: true;
  };

export function FormField(props: InputProps | TextareaProps) {
  const inputId = props.id ?? String(props.name ?? props.label);

  if (props.multiline) {
    const { label, error, multiline: _multiline, ...textareaProps } = props;

    return (
      <label className="form-field" htmlFor={inputId}>
        <span>{label}</span>
        <textarea
          {...textareaProps}
          id={inputId}
          className="form-textarea"
          aria-invalid={Boolean(error)}
        />
        <span className="field-error">{error ?? ""}</span>
      </label>
    );
  }

  const { label, error, multiline: _multiline, ...inputProps } = props;

  return (
    <label className="form-field" htmlFor={inputId}>
      <span>{label}</span>
      <input {...inputProps} id={inputId} aria-invalid={Boolean(error)} />
      <span className="field-error">{error ?? ""}</span>
    </label>
  );
}
