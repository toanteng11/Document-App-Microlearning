import { useMutation } from "@apollo/client/react";
import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../features/auth/components/AuthCard";
import { FormAlert } from "../features/auth/components/FormAlert";
import { validateEmail } from "../features/auth/auth.validation";
import { FORGOT_PASSWORD_MUTATION } from "../graphql/mutations/auth";
import { Button } from "../shared/components/Button";
import { FormField } from "../shared/components/FormField";
import { extractAppError } from "../shared/lib/formErrors";

const safeSuccessMessage = "Nếu email hợp lệ, hướng dẫn đặt lại mật khẩu đã được gửi.";

export function ForgotPasswordPage() {
  const [forgotPassword] = useMutation<
    { forgotPassword: { success: boolean; message?: string | null } },
    { email: string }
  >(FORGOT_PASSWORD_MUTATION);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = validateEmail(email) ?? undefined;
    setEmailError(nextEmailError);
    setFormError(null);
    setSuccessMessage(null);

    if (nextEmailError) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await forgotPassword({ variables: { email } });
      setSuccessMessage(result.data?.forgotPassword.message ?? safeSuccessMessage);
    } catch (error) {
      const appError = extractAppError(error);

      if (appError.field === "email") {
        setEmailError(appError.message);
      } else {
        setFormError(appError.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Quên mật khẩu"
      title="Khôi phục quyền truy cập"
      description="Nhập email tài khoản để nhận liên kết đặt lại mật khẩu."
    >
      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          error={emailError}
          onChange={(event) => setEmail(event.target.value)}
        />
        <div className="form-actions">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang gửi" : "Gửi hướng dẫn"}
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/login">Quay lại đăng nhập</Link>
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
