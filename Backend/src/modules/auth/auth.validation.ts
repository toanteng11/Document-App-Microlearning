import { z } from "zod";
import { ValidationError } from "../../shared/errors";

const emailSchema = z.string().trim().toLowerCase().email();
const fullNameSchema = z.string().trim().min(2).max(100);

export function normalizeEmail(value: string): string {
  const parsed = emailSchema.safeParse(value);

  if (!parsed.success) {
    throw new ValidationError("Email không hợp lệ", { field: "email" });
  }

  return parsed.data;
}

export function normalizeFullName(value: string): string {
  const parsed = fullNameSchema.safeParse(value);

  if (!parsed.success) {
    throw new ValidationError("Họ tên cần từ 2 đến 100 ký tự", { field: "full_name" });
  }

  return parsed.data;
}

export function validateRequiredPassword(value: string, field = "password"): void {
  if (typeof value !== "string" || value.length === 0) {
    throw new ValidationError("Vui lòng nhập mật khẩu", { field });
  }
}

export function validatePasswordPolicy(value: string, field = "password"): void {
  validateRequiredPassword(value, field);

  const hasMinimumLength = value.length >= 8;
  const hasLetter = /[A-Za-z]/.test(value);
  const hasNumber = /\d/.test(value);

  if (!hasMinimumLength || !hasLetter || !hasNumber) {
    throw new ValidationError("Mật khẩu cần tối thiểu 8 ký tự và gồm chữ, số", { field });
  }
}

export function normalizeOptionalBio(value: unknown): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  const parsed = z.string().trim().max(500).safeParse(value);

  if (!parsed.success) {
    throw new ValidationError("Bio không vượt quá 500 ký tự", { field: "bio" });
  }

  return parsed.data;
}

export function normalizeOptionalAvatarUrl(value: unknown): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  const parsed = z.string().trim().url().safeParse(value);

  if (!parsed.success) {
    throw new ValidationError("URL ảnh đại diện không hợp lệ", { field: "avatar_url" });
  }

  return parsed.data;
}
