import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthCard } from "../features/auth/components/AuthCard";
import { FormAlert } from "../features/auth/components/FormAlert";
import { PasswordField } from "../features/auth/components/PasswordField";
import {
  hasErrors,
  validateRegisterForm,
  type FieldErrors
} from "../features/auth/auth.validation";
import { useAuth } from "../features/auth/useAuth";
import { Button } from "../shared/components/Button";
import { FormField } from "../shared/components/FormField";
import { extractAppError } from "../shared/lib/formErrors";
import { getPostAuthRedirect } from "../shared/lib/routeRedirect";

type RegisterFields = "full_name" | "email" | "password";

export function RegisterPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ full_name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegisterFields>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextFieldErrors = validateRegisterForm(values);
    setFieldErrors(nextFieldErrors);
    setFormError(null);

    if (hasErrors(nextFieldErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await auth.register(values);
      navigate(getPostAuthRedirect(user), { replace: true });
    } catch (error) {
      const appError = extractAppError(error);

      if (
        appError.field === "full_name" ||
        appError.field === "email" ||
        appError.field === "password"
      ) {
        setFieldErrors({ [appError.field]: appError.message });
      } else {
        setFormError(appError.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Đăng ký"
      title="Tạo tài khoản học tập"
      description="Tài khoản mới mặc định có vai trò learner."
    >
      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        <FormField
          label="Họ tên"
          name="full_name"
          autoComplete="name"
          value={values.full_name}
          error={fieldErrors.full_name}
          onChange={(event) =>
            setValues((current) => ({ ...current, full_name: event.target.value }))
          }
        />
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
          id="register-password"
          label="Mật khẩu"
          name="password"
          autoComplete="new-password"
          value={values.password}
          error={fieldErrors.password}
          onChange={(event) =>
            setValues((current) => ({ ...current, password: event.target.value }))
          }
        />
        <div className="form-actions">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang tạo tài khoản" : "Tạo tài khoản"}
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/login">Đăng nhập</Link>
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
