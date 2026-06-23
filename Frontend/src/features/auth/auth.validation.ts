export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (!emailPattern.test(email.trim())) {
    return "Email không hợp lệ";
  }

  return null;
}

export function validateFullName(fullName: string): string | null {
  const normalized = fullName.trim();

  if (normalized.length < 2 || normalized.length > 100) {
    return "Họ tên cần từ 2 đến 100 ký tự";
  }

  return null;
}

export function validateRequiredPassword(password: string): string | null {
  if (!password) {
    return "Vui lòng nhập mật khẩu";
  }

  return null;
}

export function validatePasswordPolicy(password: string): string | null {
  const requiredError = validateRequiredPassword(password);

  if (requiredError) {
    return requiredError;
  }

  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Mật khẩu cần tối thiểu 8 ký tự và gồm chữ, số";
  }

  return null;
}

export function validateLoginForm(values: {
  email: string;
  password: string;
}): FieldErrors<"email" | "password"> {
  return {
    ...(validateEmail(values.email) ? { email: validateEmail(values.email) ?? undefined } : {}),
    ...(validateRequiredPassword(values.password)
      ? { password: validateRequiredPassword(values.password) ?? undefined }
      : {})
  };
}

export function validateRegisterForm(values: {
  full_name: string;
  email: string;
  password: string;
}): FieldErrors<"full_name" | "email" | "password"> {
  return {
    ...(validateFullName(values.full_name)
      ? { full_name: validateFullName(values.full_name) ?? undefined }
      : {}),
    ...(validateEmail(values.email) ? { email: validateEmail(values.email) ?? undefined } : {}),
    ...(validatePasswordPolicy(values.password)
      ? { password: validatePasswordPolicy(values.password) ?? undefined }
      : {})
  };
}

export function validateResetPasswordForm(values: {
  newPassword: string;
  confirmPassword: string;
}): FieldErrors<"newPassword" | "confirmPassword"> {
  const passwordError = validatePasswordPolicy(values.newPassword);

  return {
    ...(passwordError ? { newPassword: passwordError } : {}),
    ...(values.confirmPassword !== values.newPassword
      ? { confirmPassword: "Mật khẩu xác nhận không khớp" }
      : {})
  };
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}
