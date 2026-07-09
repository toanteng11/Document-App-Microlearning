import { Types } from "mongoose";
import { z } from "zod";
import { ValidationError } from "../../shared/errors";
import { LESSON_TYPES, type LessonType } from "./lesson.constants";
import type {
  ArticleLessonContent,
  CreateLessonInput,
  FlashcardLessonContent,
  LessonContent,
  LessonContentInput,
  UpdateLessonInput,
  VideoLessonContent
} from "./lesson.types";

const lessonTitleSchema = z.string().trim().min(2).max(150);
const lessonTypeSchema = z.enum(LESSON_TYPES);
const durationMinSchema = z.number().finite().min(0);
const durationSecondsSchema = z.number().int().positive();
const readingTimeSchema = z.number().int().min(0);
const urlSchema = z.string().trim().url();
const transcriptSchema = z.string().trim().max(20_000);
const cardTextSchema = z.string().trim().min(1).max(2_000);
const articleBodySchema = z.string().trim().min(100);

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

function normalizeHttpUrl(value: unknown, field: string, message: string): string {
  const url = parseOrThrow(urlSchema, value, message, field);
  const parsedUrl = new URL(url);

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throwValidation(message, field);
  }

  return url;
}

function normalizeOptionalHttpUrl(value: unknown, field: string, message: string) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return normalizeHttpUrl(value, field, message);
}

function rejectUnsafeArticleBody(body: string): void {
  const unsafePattern = /<script\b|on\w+\s*=|javascript:/i;

  if (unsafePattern.test(body)) {
    throwValidation("Noi dung article chua HTML hoac script khong an toan", "content.body");
  }
}

export function normalizeLessonId(id: string, field = "id"): string {
  if (!Types.ObjectId.isValid(id)) {
    throwValidation("Lesson ID khong hop le", field);
  }

  return id;
}

export function normalizeLessonTitle(value: unknown): string {
  return parseOrThrow(lessonTitleSchema, value, "Ten lesson can tu 2 den 150 ky tu", "title");
}

export function normalizeLessonType(value: unknown): LessonType {
  return parseOrThrow(lessonTypeSchema, value, "Loai lesson khong hop le", "type");
}

export function normalizeOptionalDurationMin(value: unknown): number | null | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  return parseOrThrow(
    durationMinSchema,
    value,
    "Thoi luong lesson phai lon hon hoac bang 0",
    "duration_min"
  );
}

export function normalizeVideoContent(input: LessonContentInput): VideoLessonContent {
  return {
    video_url: normalizeHttpUrl(input.video_url, "content.video_url", "Video URL khong hop le"),
    thumbnail_url: normalizeOptionalHttpUrl(
      input.thumbnail_url,
      "content.thumbnail_url",
      "Thumbnail URL khong hop le"
    ),
    duration_seconds: parseOrThrow(
      durationSecondsSchema,
      input.duration_seconds,
      "Video duration phai lon hon 0",
      "content.duration_seconds"
    ),
    transcript:
      input.transcript === undefined || input.transcript === null || input.transcript === ""
        ? null
        : parseOrThrow(
            transcriptSchema,
            input.transcript,
            "Transcript khong qua 20000 ky tu",
            "content.transcript"
          )
  };
}

export function normalizeFlashcardContent(input: LessonContentInput): FlashcardLessonContent {
  const cards = input.cards;

  if (!Array.isArray(cards) || cards.length < 2) {
    throwValidation("Flashcard lesson can it nhat 2 the", "content.cards");
  }

  return {
    cards: cards.map((card, index) => ({
      front: parseOrThrow(
        cardTextSchema,
        card.front,
        "Mat truoc flashcard khong duoc rong",
        `content.cards.${index}.front`
      ),
      back: parseOrThrow(
        cardTextSchema,
        card.back,
        "Mat sau flashcard khong duoc rong",
        `content.cards.${index}.back`
      )
    }))
  };
}

export function normalizeArticleContent(input: LessonContentInput): ArticleLessonContent {
  const body = parseOrThrow(
    articleBodySchema,
    input.body,
    "Article body can toi thieu 100 ky tu",
    "content.body"
  );

  rejectUnsafeArticleBody(body);

  return {
    body,
    reading_time_min:
      input.reading_time_min === undefined || input.reading_time_min === null
        ? null
        : parseOrThrow(
            readingTimeSchema,
            input.reading_time_min,
            "Reading time phai lon hon hoac bang 0",
            "content.reading_time_min"
          )
  };
}

export function normalizeLessonContent(type: LessonType, input: LessonContentInput): LessonContent {
  if (!input || typeof input !== "object") {
    throwValidation("Lesson content khong hop le", "content");
  }

  if (type === "video") {
    return normalizeVideoContent(input);
  }

  if (type === "flashcard") {
    return normalizeFlashcardContent(input);
  }

  return normalizeArticleContent(input);
}

export function normalizeCreateLessonInput(input: CreateLessonInput) {
  if (!Types.ObjectId.isValid(input.section_id)) {
    throwValidation("Section ID khong hop le", "section_id");
  }

  const type = normalizeLessonType(input.type);
  const duration_min = normalizeOptionalDurationMin(input.duration_min);

  return {
    section_id: input.section_id,
    title: normalizeLessonTitle(input.title),
    type,
    is_free_preview: input.is_free_preview ?? undefined,
    ...(duration_min !== undefined ? { duration_min } : {}),
    content: normalizeLessonContent(type, input.content)
  };
}

export function normalizeUpdateLessonInput(input: UpdateLessonInput, type: LessonType) {
  const duration_min = normalizeOptionalDurationMin(input.duration_min);
  const update = {
    ...(input.title !== undefined && input.title !== null
      ? { title: normalizeLessonTitle(input.title) }
      : {}),
    ...(input.is_free_preview !== undefined && input.is_free_preview !== null
      ? { is_free_preview: input.is_free_preview }
      : {}),
    ...(duration_min !== undefined ? { duration_min } : {}),
    ...(input.content !== undefined && input.content !== null
      ? { content: normalizeLessonContent(type, input.content) }
      : {})
  };

  if (Object.keys(update).length === 0) {
    throwValidation("Can cung cap it nhat mot truong de cap nhat lesson", "input");
  }

  return update;
}
