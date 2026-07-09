import { Types } from "mongoose";
import { z } from "zod";
import {
  NOTIFICATION_REF_TYPES,
  NOTIFICATION_TYPES,
  type NotificationRefType,
  type NotificationType
} from "../../models/Notification.model";
import { ValidationError } from "../../shared/errors";
import { normalizePagination } from "../../shared/pagination";
import type { NotificationPaginationInput } from "./notification.types";

const titleSchema = z.string().trim().min(1).max(150);
const bodySchema = z.string().trim().max(1000);
const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);
const notificationRefTypeSchema = z.enum(NOTIFICATION_REF_TYPES);

function throwValidation(message: string, field: string): never {
  throw new ValidationError(message, { field });
}

export function normalizeNotificationObjectId(value: string, field: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throwValidation(`${field} khong hop le`, field);
  }

  return value;
}

export function normalizeNotificationTitle(value: unknown): string {
  const parsed = titleSchema.safeParse(value);

  if (!parsed.success) {
    throwValidation("Tieu de notification can tu 1 den 150 ky tu", "title");
  }

  return parsed.data;
}

export function normalizeNotificationBody(value: unknown): string {
  const parsed = bodySchema.safeParse(value ?? "");

  if (!parsed.success) {
    throwValidation("Noi dung notification khong qua 1000 ky tu", "body");
  }

  return parsed.data;
}

export function normalizeNotificationType(value: unknown): NotificationType {
  const parsed = notificationTypeSchema.safeParse(value);

  if (!parsed.success) {
    throwValidation("Loai notification khong hop le", "type");
  }

  return parsed.data;
}

export function normalizeNotificationRefType(
  value?: NotificationRefType | null
): NotificationRefType | null {
  if (value === undefined || value === null) {
    return null;
  }

  const parsed = notificationRefTypeSchema.safeParse(value);

  if (!parsed.success) {
    throwValidation("Loai ref notification khong hop le", "ref_type");
  }

  return parsed.data;
}

export function normalizeNotificationPagination(input?: NotificationPaginationInput | null) {
  return normalizePagination({
    page: input?.page ?? undefined,
    limit: input?.limit ?? undefined
  });
}

