import { Types } from "mongoose";
import { z } from "zod";
import { AUDIT_TARGET_TYPES } from "../../models/AuditLog.model";
import { ValidationError } from "../../shared/errors";
import type { AuditLogFilterInput, AuditLogPaginationInput } from "./audit.types";

const actionSchema = z.string().trim().min(1).max(100);
const targetIdSchema = z.string().trim().min(1).max(100);
const targetTypeSchema = z.enum(AUDIT_TARGET_TYPES);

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

export function normalizeAuditObjectId(value: string, field = "id"): string {
  if (!Types.ObjectId.isValid(value)) {
    throwValidation("Audit ID khong hop le", field);
  }

  return value;
}

function normalizeOptionalObjectId(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value !== "string" || !Types.ObjectId.isValid(value)) {
    throwValidation("ObjectId khong hop le", field);
  }

  return value;
}

function normalizeOptionalDate(value: unknown, field: string): Date | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    throwValidation("Ngay khong hop le", field);
  }

  return date;
}

export function normalizeAuditFilter(input?: AuditLogFilterInput | null) {
  const actorId = normalizeOptionalObjectId(input?.actorId, "actorId");
  const dateFrom = normalizeOptionalDate(input?.date_from, "date_from");
  const dateTo = normalizeOptionalDate(input?.date_to, "date_to");

  if (dateFrom && dateTo && dateFrom > dateTo) {
    throwValidation("date_from phai nho hon hoac bang date_to", "date_from");
  }

  return {
    ...(actorId ? { actorId } : {}),
    ...(input?.action
      ? {
          action: parseOrThrow(
            actionSchema,
            input.action,
            "Audit action khong hop le",
            "action"
          )
        }
      : {}),
    ...(input?.target_type
      ? {
          target_type: parseOrThrow(
            targetTypeSchema,
            input.target_type,
            "Audit target_type khong hop le",
            "target_type"
          )
        }
      : {}),
    ...(input?.target_id
      ? {
          target_id: parseOrThrow(
            targetIdSchema,
            input.target_id,
            "Audit target_id khong hop le",
            "target_id"
          )
        }
      : {}),
    ...(dateFrom ? { date_from: dateFrom } : {}),
    ...(dateTo ? { date_to: dateTo } : {})
  };
}

export function normalizeAuditPagination(input?: AuditLogPaginationInput | null) {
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

