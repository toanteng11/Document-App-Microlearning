type FormAlertProps = {
  type?: "error" | "success";
  children: string;
};

export function FormAlert({ type = "error", children }: FormAlertProps) {
  return (
    <p className={type === "success" ? "success-box" : "inline-alert"} role="alert">
      {children}
    </p>
  );
}
