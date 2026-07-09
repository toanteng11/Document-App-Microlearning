import { Types } from "mongoose";
import { z } from "zod";
import { userRoles, type UserRole } from "../../models/User.model";
import { ValidationError } from "../../shared/errors";
import type { AdminUserFilterInput, AdminUserPaginationInput } from "./admin-user.types";

const searchSchema = z.string().trim().max(100);
const roleSchema = z.enum(userRoles);
const rolesSchema = z.array(roleSchema).min(1);

function throwValidation(message: string, field: string): never {
  throw new ValidationError(message, { field });
}

function parseOrThrow<T>(schema: z.ZodType<T>, value: unknown, message: string, field: string): T {
  const parsed = schema.safeParse(value);

  if (!parsed.success) {
    throwValidation(message, field);
  }

  return parsed.data;
}

export function normalizeUserObjectId(value: string, field = "id"): string {
  if (!Types.ObjectId.isValid(value)) {
    throwValidation("User ID khong hop le", field);
  }

  return value;
}

export function normalizeAdminUserFilter(input?: AdminUserFilterInput | null) {
  const search =
    input?.search === undefined || input.search === null
      ? undefined
      : parseOrThrow(searchSchema, input.search, "Tu khoa tim kiem khong qua 100 ky tu", "search");

  return {
    ...(search && search.length > 0 ? { search } : {}),
    ...(input?.role
      ? { role: parseOrThrow(roleSchema, input.role, "Role khong hop le", "role") }
      : {}),
    ...(input?.is_active !== undefined && input.is_active !== null
      ? { is_active: input.is_active }
      : {})
  };
}

export function normalizeUserRoles(input: UserRole[]): UserRole[] {
  const roles = parseOrThrow(rolesSchema, input, "Can chon it nhat mot role", "roles");
  return [...new Set(roles)];
}

export function normalizeAdminUserPagination(input?: AdminUserPaginationInput | null) {
  const page = input?.page ?? 1;
  const limit = input?.limit ?? 20;

  if (!Number.isInteger(page) || page < 1) {
    throwValidation("Page phai lon hon hoac bang 1", "page");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throwValidation("Limit phai nam trong khoang 1 den 100", "limit");
  }

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
}

