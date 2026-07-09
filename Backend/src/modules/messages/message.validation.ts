import { Types } from "mongoose";
import { z } from "zod";
import { ValidationError } from "../../shared/errors";
import { normalizePagination } from "../../shared/pagination";
import type { MessagePaginationInput } from "./message.types";

const messageContentSchema = z.string().trim().min(1).max(2000);

function throwValidation(message: string, field: string): never {
  throw new ValidationError(message, { field });
}

export function normalizeMessageObjectId(value: string, field: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throwValidation(`${field} khong hop le`, field);
  }

  return value;
}

export function normalizeMessageContent(value: unknown): string {
  const parsed = messageContentSchema.safeParse(value);

  if (!parsed.success) {
    throwValidation("Noi dung message can tu 1 den 2000 ky tu", "content");
  }

  return parsed.data;
}

export function normalizeMessagePagination(input?: MessagePaginationInput | null) {
  return normalizePagination({
    page: input?.page ?? undefined,
    limit: input?.limit ?? undefined
  });
}

