import { describe, expect, it } from "vitest";
import {
  hasErrors,
  validateLoginForm,
  validateRegisterForm,
  validateResetPasswordForm
} from "../../src/features/auth/auth.validation";
import { validateProfileForm } from "../../src/features/profile/profile.validation";

describe("auth/profile validation", () => {
  it("validates login inputs", () => {
    const errors = validateLoginForm({ email: "bad-email", password: "" });

    expect(errors.email).toBe("Email không hợp lệ");
    expect(errors.password).toBe("Vui lòng nhập mật khẩu");
    expect(hasErrors(errors)).toBe(true);
  });

  it("validates register password policy", () => {
    const errors = validateRegisterForm({
      full_name: "Nguyen Van A",
      email: "learner@example.test",
      password: "password"
    });

    expect(errors.password).toContain("tối thiểu 8 ký tự");
  });

  it("validates reset password confirmation", () => {
    const errors = validateResetPasswordForm({
      newPassword: "Password123",
      confirmPassword: "Password124"
    });

    expect(errors.confirmPassword).toBe("Mật khẩu xác nhận không khớp");
  });

  it("validates profile fields", () => {
    const errors = validateProfileForm({
      full_name: "A",
      bio: "x".repeat(501),
      avatar_url: "not-a-url"
    });

    expect(errors.full_name).toBeTruthy();
    expect(errors.bio).toBeTruthy();
    expect(errors.avatar_url).toBeTruthy();
  });
});
