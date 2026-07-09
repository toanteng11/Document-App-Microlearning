import { Types } from "mongoose";
import { ValidationError } from "../../shared/errors";
import { ENROLLMENT_STATUSES, type EnrollmentStatus } from "../../models/Enrollment.model";
import type { PaginationInput } from "../courses/course.types";
import { normalizePagination } from "../../shared/pagination";

export function normalizeObjectId(value: string, field: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throw new ValidationError(`${field} khong hop le`, { field });
  }

  return value;
}

export function normalizeEnrollmentStatus(value?: EnrollmentStatus | null) {
  if (value === undefined || value === null) {
    return null;
  }

  if (!ENROLLMENT_STATUSES.includes(value)) {
    throw new ValidationError("Trang thai enrollment khong hop le", { field: "status" });
  }

  return value;
}

export function normalizeEnrollmentPagination(input?: PaginationInput | null) {
  return normalizePagination({
    page: input?.page ?? undefined,
    limit: input?.limit ?? undefined
  });
}
