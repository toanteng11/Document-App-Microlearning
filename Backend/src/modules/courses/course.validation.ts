import { z } from "zod";
import { Types } from "mongoose";
import { COURSE_CATEGORIES, COURSE_LEVELS, COURSE_STATUSES, PRICE_TYPES } from "./course.constants";
import { ValidationError } from "../../shared/errors";
import type {
  AdminCourseFilterInput,
  CourseFilterInput,
  CreateCourseInput,
  MyCoursesArgs,
  PaginationInput,
  UpdateCourseInput
} from "./course.types";

const titleSchema = z.string().trim().min(10).max(200);
const descriptionSchema = z.string().trim().min(20);
const priceSchema = z.number().finite().min(0);
const tagSchema = z.string().trim().min(1).max(30);
const tagsSchema = z.array(tagSchema).max(10);
const searchSchema = z.string().trim().max(100);
const thumbnailUrlSchema = z.string().trim().url();
const archiveReasonSchema = z.string().trim().min(10).max(500);
const courseLevelSchema = z.enum(COURSE_LEVELS);
const courseCategorySchema = z.enum(COURSE_CATEGORIES);
const courseStatusSchema = z.enum(COURSE_STATUSES);
const priceTypeSchema = z.enum(PRICE_TYPES);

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

export function normalizeCourseId(id: string, field = "id"): string {
  if (!Types.ObjectId.isValid(id)) {
    throwValidation("Course ID khong hop le", field);
  }

  return id;
}

export function normalizeCourseTitle(value: unknown): string {
  return parseOrThrow(titleSchema, value, "Ten khoa hoc can tu 10 den 200 ky tu", "title");
}

export function normalizeCourseDescription(value: unknown): string {
  return parseOrThrow(
    descriptionSchema,
    value,
    "Mo ta khoa hoc can toi thieu 20 ky tu",
    "description"
  );
}

export function normalizeCoursePrice(value: unknown): number {
  return parseOrThrow(priceSchema, value ?? 0, "Gia khoa hoc phai lon hon hoac bang 0", "price");
}

export function normalizeCourseTags(value: unknown): string[] {
  if (value === undefined || value === null) {
    return [];
  }

  const tags = parseOrThrow(tagsSchema, value, "Tags khong hop le", "tags");
  const normalizedTags = tags
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0);

  return [...new Set(normalizedTags)];
}

export function normalizeCourseSearch(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  const search = parseOrThrow(
    searchSchema,
    value,
    "Tu khoa tim kiem khong qua 100 ky tu",
    "search"
  );

  return search.length > 0 ? search : undefined;
}

export function normalizeOptionalThumbnailUrl(value: unknown): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === "") {
    return null;
  }

  return parseOrThrow(thumbnailUrlSchema, value, "URL anh khoa hoc khong hop le", "thumbnail_url");
}

export function normalizeCourseLevel(value: unknown) {
  return parseOrThrow(courseLevelSchema, value, "Cap do khoa hoc khong hop le", "level");
}

export function normalizeCourseCategory(value: unknown) {
  return parseOrThrow(courseCategorySchema, value, "Danh muc khoa hoc khong hop le", "category");
}

export function normalizeCourseStatus(value: unknown) {
  return parseOrThrow(courseStatusSchema, value, "Trang thai khoa hoc khong hop le", "status");
}

export function normalizeCreateCourseInput(input: CreateCourseInput) {
  return {
    title: normalizeCourseTitle(input.title),
    description: normalizeCourseDescription(input.description),
    level: normalizeCourseLevel(input.level),
    category: normalizeCourseCategory(input.category),
    price: normalizeCoursePrice(input.price),
    tags: normalizeCourseTags(input.tags),
    ...(input.thumbnail_url !== undefined
      ? { thumbnail_url: normalizeOptionalThumbnailUrl(input.thumbnail_url) }
      : {})
  };
}

export function normalizeUpdateCourseInput(input: UpdateCourseInput) {
  const update = {
    ...(input.title !== undefined && input.title !== null
      ? { title: normalizeCourseTitle(input.title) }
      : {}),
    ...(input.description !== undefined && input.description !== null
      ? { description: normalizeCourseDescription(input.description) }
      : {}),
    ...(input.level !== undefined && input.level !== null
      ? { level: normalizeCourseLevel(input.level) }
      : {}),
    ...(input.category !== undefined && input.category !== null
      ? { category: normalizeCourseCategory(input.category) }
      : {}),
    ...(input.price !== undefined && input.price !== null
      ? { price: normalizeCoursePrice(input.price) }
      : {}),
    ...(input.tags !== undefined ? { tags: normalizeCourseTags(input.tags) } : {}),
    ...(input.thumbnail_url !== undefined
      ? { thumbnail_url: normalizeOptionalThumbnailUrl(input.thumbnail_url) }
      : {}),
    ...(input.is_free_preview !== undefined && input.is_free_preview !== null
      ? { is_free_preview: input.is_free_preview }
      : {})
  };

  if (Object.keys(update).length === 0) {
    throwValidation("Can cung cap it nhat mot truong de cap nhat", "input");
  }

  return update;
}

export function normalizeCourseFilter(input?: CourseFilterInput | null) {
  const search = normalizeCourseSearch(input?.search);

  return {
    ...(search ? { search } : {}),
    ...(input?.category ? { category: normalizeCourseCategory(input.category) } : {}),
    ...(input?.level ? { level: normalizeCourseLevel(input.level) } : {}),
    priceType: input?.priceType
      ? parseOrThrow(priceTypeSchema, input.priceType, "Kieu gia khong hop le", "priceType")
      : "all"
  };
}

export function normalizeAdminCourseFilter(input?: AdminCourseFilterInput | null) {
  const search = normalizeCourseSearch(input?.search);
  const instructorId = input?.instructorId ?? undefined;

  if (instructorId && !Types.ObjectId.isValid(instructorId)) {
    throwValidation("Instructor ID khong hop le", "instructorId");
  }

  return {
    ...(search ? { search } : {}),
    ...(input?.status ? { status: normalizeCourseStatus(input.status) } : {}),
    ...(input?.category ? { category: normalizeCourseCategory(input.category) } : {}),
    ...(input?.level ? { level: normalizeCourseLevel(input.level) } : {}),
    ...(instructorId ? { instructorId } : {})
  };
}

export function normalizeArchiveCourseReason(
  value: unknown,
  options: { required: boolean }
): string | null {
  if (value === undefined || value === null || value === "") {
    if (options.required) {
      throwValidation("Ly do archive course la bat buoc", "reason");
    }

    return null;
  }

  return parseOrThrow(
    archiveReasonSchema,
    value,
    "Ly do archive can tu 10 den 500 ky tu",
    "reason"
  );
}

export function normalizeMyCoursesArgs(args: MyCoursesArgs) {
  return {
    ...(args.status ? { status: normalizeCourseStatus(args.status) } : {}),
    pagination: normalizeCoursePagination(args.pagination)
  };
}

export function normalizeCoursePagination(input?: PaginationInput | null) {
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
