import { Types } from "mongoose";
import { z } from "zod";
import { ValidationError } from "../../shared/errors";
import type { CreateSectionInput, UpdateSectionInput } from "./section.types";

const sectionTitleSchema = z.string().trim().min(2).max(150);
const sectionDescriptionSchema = z.string().trim().max(500);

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

export function normalizeSectionId(id: string, field = "id"): string {
  if (!Types.ObjectId.isValid(id)) {
    throwValidation("Section ID khong hop le", field);
  }

  return id;
}

export function normalizeSectionTitle(value: unknown): string {
  return parseOrThrow(sectionTitleSchema, value, "Ten section can tu 2 den 150 ky tu", "title");
}

export function normalizeOptionalSectionDescription(value: unknown): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  return parseOrThrow(
    sectionDescriptionSchema,
    value,
    "Mo ta section khong qua 500 ky tu",
    "description"
  );
}

export function normalizeCreateSectionInput(input: CreateSectionInput) {
  if (!Types.ObjectId.isValid(input.course_id)) {
    throwValidation("Course ID khong hop le", "course_id");
  }

  return {
    course_id: input.course_id,
    title: normalizeSectionTitle(input.title),
    description: normalizeOptionalSectionDescription(input.description) ?? null
  };
}

export function normalizeUpdateSectionInput(input: UpdateSectionInput) {
  const update = {
    ...(input.title !== undefined && input.title !== null
      ? { title: normalizeSectionTitle(input.title) }
      : {}),
    ...(input.description !== undefined
      ? { description: normalizeOptionalSectionDescription(input.description) ?? null }
      : {})
  };

  if (Object.keys(update).length === 0) {
    throwValidation("Can cung cap it nhat mot truong de cap nhat section", "input");
  }

  return update;
}
