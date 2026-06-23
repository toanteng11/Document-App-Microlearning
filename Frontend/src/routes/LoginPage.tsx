import { type FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthCard } from "../features/auth/components/AuthCard";
import { FormAlert } from "../features/auth/components/FormAlert";
import { PasswordField } from "../features/auth/components/PasswordField";
import { hasErrors, validateLoginForm, type FieldErrors } from "../features/auth/auth.validation";
import { useAuth } from "../features/auth/useAuth";
import { Button } from "../shared/components/Button";
import { FormField } from "../shared/components/FormField";
import { extractAppError } from "../shared/lib/formErrors";
import { getPostAuthRedirect } from "../shared/lib/routeRedirect";

type LoginFields = "email" | "password";

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<LoginFields>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextFieldErrors = validateLoginForm(values);
    setFieldErrors(nextFieldErrors);
    setFormError(null);

    if (hasErrors(nextFieldErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await auth.login(values);
      navigate(getPostAuthRedirect(user, searchParams.get("next")), { replace: true });
    } catch (error) {
      const appError = extractAppError(error);

      if (appError.field === "email" || appError.field === "password") {
        setFieldErrors({ [appError.field]: appError.message });
      } else {
        setFormError(
          appError.domainCode === "ACCOUNT_LOCKED" ? "Tài khoản đã bị khóa" : appError.message
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Đăng nhập"
      title="Chào mừng quay lại"
      description="Tiếp tục học, quản lý hồ sơ và truy cập các khóa học của bạn."
    >
      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={fieldErrors.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
        />
        <PasswordField
          id="login-password"
          label="Mật khẩu"
          name="password"
          autoComplete="current-password"
          value={values.password}
          error={fieldErrors.password}
          onChange={(event) =>
            setValues((current) => ({ ...current, password: event.target.value }))
          }
        />
        <div className="form-actions">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang đăng nhập" : "Đăng nhập"}
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/forgot-password">Quên mật khẩu</Link>
          </Button>
        </div>
        <p className="form-footer">
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </p>
      </form>
    </AuthCard>
  );
}
