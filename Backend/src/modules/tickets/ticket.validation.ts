import { Types } from "mongoose";
import { z } from "zod";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus
} from "../../models/SupportTicket.model";
import { ValidationError } from "../../shared/errors";
import { normalizePagination } from "../../shared/pagination";
import type {
  CreateSupportTicketInput,
  TicketFilterInput,
  TicketPaginationInput
} from "./ticket.types";

const subjectSchema = z.string().trim().min(10).max(200);
const descriptionSchema = z.string().trim().min(20);
const categorySchema = z.enum(TICKET_CATEGORIES);
const statusSchema = z.enum(TICKET_STATUSES);
const prioritySchema = z.enum(TICKET_PRIORITIES);

function throwValidation(message: string, field: string): never {
  throw new ValidationError(message, { field });
}

export function normalizeTicketObjectId(value: string, field: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throwValidation(`${field} khong hop le`, field);
  }

  return value;
}

function parseOrThrow<T>(schema: z.ZodType<T>, value: unknown, message: string, field: string): T {
  const parsed = schema.safeParse(value);

  if (!parsed.success) {
    throwValidation(message, field);
  }

  return parsed.data;
}

export function normalizeCreateSupportTicketInput(input: CreateSupportTicketInput) {
  return {
    subject: parseOrThrow(
      subjectSchema,
      input.subject,
      "Tieu de ticket can tu 10 den 200 ky tu",
      "subject"
    ),
    description: parseOrThrow(
      descriptionSchema,
      input.description,
      "Mo ta ticket can toi thieu 20 ky tu",
      "description"
    ),
    category: parseOrThrow(categorySchema, input.category, "Danh muc ticket khong hop le", "category")
  };
}

export function normalizeTicketStatus(value?: TicketStatus | null): TicketStatus | null {
  if (value === undefined || value === null) {
    return null;
  }

  return parseOrThrow(statusSchema, value, "Trang thai ticket khong hop le", "status");
}

export function normalizeTicketPriority(value?: TicketPriority | null): TicketPriority | null {
  if (value === undefined || value === null) {
    return null;
  }

  return parseOrThrow(prioritySchema, value, "Do uu tien ticket khong hop le", "priority");
}

export function normalizeTicketCategory(value?: TicketCategory | null): TicketCategory | null {
  if (value === undefined || value === null) {
    return null;
  }

  return parseOrThrow(categorySchema, value, "Danh muc ticket khong hop le", "category");
}

export function normalizeTicketFilter(input?: TicketFilterInput | null) {
  return {
    ...(normalizeTicketStatus(input?.status) ? { status: normalizeTicketStatus(input?.status) } : {}),
    ...(normalizeTicketPriority(input?.priority)
      ? { priority: normalizeTicketPriority(input?.priority) }
      : {}),
    ...(normalizeTicketCategory(input?.category)
      ? { category: normalizeTicketCategory(input?.category) }
      : {}),
    ...(input?.assigned_to
      ? { assigned_to: normalizeTicketObjectId(input.assigned_to, "assigned_to") }
      : {})
  };
}

export function normalizeTicketPagination(input?: TicketPaginationInput | null) {
  return normalizePagination({
    page: input?.page ?? undefined,
    limit: input?.limit ?? undefined
  });
}

