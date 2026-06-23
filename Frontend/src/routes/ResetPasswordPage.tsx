import { useMutation } from "@apollo/client/react";
import { type FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthCard } from "../features/auth/components/AuthCard";
import { FormAlert } from "../features/auth/components/FormAlert";
import { PasswordField } from "../features/auth/components/PasswordField";
import {
  hasErrors,
  validateResetPasswordForm,
  type FieldErrors
} from "../features/auth/auth.validation";
import { RESET_PASSWORD_MUTATION } from "../graphql/mutations/auth";
import { Button } from "../shared/components/Button";
import { extractAppError } from "../shared/lib/formErrors";

type ResetFields = "newPassword" | "confirmPassword";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [resetPassword] = useMutation<
    { resetPassword: { success: boolean; message?: string | null } },
    { token: string; newPassword: string }
  >(RESET_PASSWORD_MUTATION);
  const [values, setValues] = useState({ newPassword: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ResetFields>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const shouldShowResetRequestLink = !token || Boolean(formError);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token) {
      setFormError("Liên kết đặt lại mật khẩu không hợp lệ.");
      return;
    }

    const nextFieldErrors = validateResetPasswordForm(values);
    setFieldErrors(nextFieldErrors);
    setFormError(null);
    setSuccessMessage(null);

    if (hasErrors(nextFieldErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await resetPassword({
        variables: {
          token,
          newPassword: values.newPassword
        }
      });
      setSuccessMessage(result.data?.resetPassword.message ?? "Đặt lại mật khẩu thành công");
    } catch (error) {
      const appError = extractAppError(error);
      setFormError(appError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Đặt lại mật khẩu"
      title="Tạo mật khẩu mới"
      description="Mật khẩu mới cần tối thiểu 8 ký tự và gồm chữ, số."
    >
      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        {!token ? (
          <FormAlert>Liên kết đặt lại mật khẩu không hợp lệ hoặc đã thiếu token.</FormAlert>
        ) : null}
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
        <PasswordField
          id="new-password"
          label="Mật khẩu mới"
          name="newPassword"
          autoComplete="new-password"
          value={values.newPassword}
          error={fieldErrors.newPassword}
          onChange={(event) =>
            setValues((current) => ({ ...current, newPassword: event.target.value }))
          }
        />
        <PasswordField
          id="confirm-password"
          label="Xác nhận mật khẩu"
          name="confirmPassword"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={fieldErrors.confirmPassword}
          onChange={(event) =>
            setValues((current) => ({ ...current, confirmPassword: event.target.value }))
          }
        />
        <div className="form-actions">
          <Button type="submit" disabled={isSubmitting || !token}>
            {isSubmitting ? "Đang lưu" : "Lưu mật khẩu mới"}
          </Button>
          {shouldShowResetRequestLink ? (
            <Button variant="secondary" asChild>
              <Link to="/forgot-password">Yêu cầu liên kết mới</Link>
            </Button>
          ) : null}
          <Button variant="ghost" asChild>
            <Link to="/login">Đăng nhập</Link>
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
