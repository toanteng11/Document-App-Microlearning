import type {
  CourseLesson,
  Flashcard,
  LessonContent,
  LessonContentInput,
  LessonType
} from "./content.types";

export type LessonFormValues = {
  title: string;
  duration_min: string;
  is_free_preview: boolean;
  video_url: string;
  thumbnail_url: string;
  duration_seconds: string;
  transcript: string;
  cards: Flashcard[];
  body: string;
  reading_time_min: string;
};

export type LessonFormErrors = Partial<Record<keyof LessonFormValues | "form", string>>;

export const lessonTypeOptions: Array<{
  type: LessonType;
  route: "video" | "flashcards" | "article";
  label: string;
}> = [
  { type: "video", route: "video", label: "Video" },
  { type: "flashcard", route: "flashcards", label: "Flashcards" },
  { type: "article", route: "article", label: "Article" }
];

export function getLessonTypeLabel(type: LessonType): string {
  return lessonTypeOptions.find((option) => option.type === type)?.label ?? type;
}

export function getLessonTypeFromRoute(value?: string): LessonType | null {
  if (value === "video") {
    return "video";
  }

  if (value === "flashcards" || value === "flashcard") {
    return "flashcard";
  }

  if (value === "article") {
    return "article";
  }

  return null;
}

export function getLessonRouteSegment(type: LessonType) {
  return lessonTypeOptions.find((option) => option.type === type)?.route ?? type;
}

export function defaultLessonFormValues(type: LessonType): LessonFormValues {
  return {
    title: "",
    duration_min: "",
    is_free_preview: type === "video",
    video_url: "",
    thumbnail_url: "",
    duration_seconds: "",
    transcript: "",
    cards: [
      {
        front: "",
        back: ""
      },
      {
        front: "",
        back: ""
      }
    ],
    body: "",
    reading_time_min: ""
  };
}

export function lessonToFormValues(lesson: CourseLesson): LessonFormValues {
  const values = defaultLessonFormValues(lesson.type);
  const content = lesson.content;

  values.title = lesson.title;
  values.duration_min = lesson.duration_min === null ? "" : String(lesson.duration_min ?? "");
  values.is_free_preview = lesson.is_free_preview;

  if (content?.__typename === "VideoContent") {
    values.video_url = content.video_url;
    values.thumbnail_url = content.thumbnail_url ?? "";
    values.duration_seconds = String(content.duration_seconds);
    values.transcript = content.transcript ?? "";
  }

  if (content?.__typename === "FlashcardContent") {
    values.cards =
      content.cards.length >= 2
        ? content.cards.map((card) => ({ ...card }))
        : defaultLessonFormValues("flashcard").cards;
  }

  if (content?.__typename === "ArticleContent") {
    values.body = content.body;
    values.reading_time_min =
      content.reading_time_min === null ? "" : String(content.reading_time_min ?? "");
  }

  return values;
}

function isHttpUrl(value: string): boolean {
  if (!URL.canParse(value)) {
    return false;
  }

  const parsedUrl = new URL(value);
  return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
}

function numberOrNull(value: string): number | null {
  if (value.trim() === "") {
    return null;
  }

  return Number(value);
}

function rejectUnsafeArticleBody(value: string): boolean {
  return /<script\b|on\w+\s*=|javascript:/i.test(value);
}

export function validateLessonForm(type: LessonType, values: LessonFormValues): LessonFormErrors {
  const errors: LessonFormErrors = {};
  const title = values.title.trim();
  const durationMin = numberOrNull(values.duration_min);

  if (title.length < 2 || title.length > 150) {
    errors.title = "Lesson title must be between 2 and 150 characters.";
  }

  if (durationMin !== null && (!Number.isFinite(durationMin) || durationMin < 0)) {
    errors.duration_min = "Duration must be greater than or equal to 0.";
  }

  if (type === "video") {
    const videoUrl = values.video_url.trim();
    const thumbnailUrl = values.thumbnail_url.trim();
    const durationSeconds = Number(values.duration_seconds);

    if (!videoUrl || !isHttpUrl(videoUrl)) {
      errors.video_url = "Video URL must be a valid http or https URL.";
    }

    if (thumbnailUrl && !isHttpUrl(thumbnailUrl)) {
      errors.thumbnail_url = "Thumbnail URL must be a valid http or https URL.";
    }

    if (!Number.isInteger(durationSeconds) || durationSeconds <= 0) {
      errors.duration_seconds = "Video duration must be a positive whole number.";
    }
  }

  if (type === "flashcard") {
    const validCards = values.cards.filter((card) => card.front.trim() && card.back.trim());

    if (validCards.length < 2) {
      errors.cards = "Flashcard lessons need at least 2 complete cards.";
    }
  }

  if (type === "article") {
    const body = values.body.trim();
    const readingTime = numberOrNull(values.reading_time_min);

    if (body.length < 100) {
      errors.body = "Article body must be at least 100 characters.";
    } else if (rejectUnsafeArticleBody(body)) {
      errors.body = "Article body contains unsafe script or HTML handlers.";
    }

    if (readingTime !== null && (!Number.isInteger(readingTime) || readingTime < 0)) {
      errors.reading_time_min = "Reading time must be a whole number greater than or equal to 0.";
    }
  }

  return errors;
}

export function buildLessonContentInput(
  type: LessonType,
  values: LessonFormValues
): LessonContentInput {
  if (type === "video") {
    const input: LessonContentInput = {
      video_url: values.video_url.trim(),
      duration_seconds: Number(values.duration_seconds)
    };
    const thumbnailUrl = values.thumbnail_url.trim();
    const transcript = values.transcript.trim();

    if (thumbnailUrl) {
      input.thumbnail_url = thumbnailUrl;
    }

    if (transcript) {
      input.transcript = transcript;
    }

    return input;
  }

  if (type === "flashcard") {
    return {
      cards: values.cards
        .filter((card) => card.front.trim() || card.back.trim())
        .map((card) => ({
          front: card.front.trim(),
          back: card.back.trim()
        }))
    };
  }

  const input: LessonContentInput = {
    body: values.body.trim()
  };
  const readingTime = numberOrNull(values.reading_time_min);

  if (readingTime !== null) {
    input.reading_time_min = readingTime;
  }

  return input;
}

export function buildLessonContentPreview(content?: LessonContent | null): string {
  if (!content) {
    return "Locked content";
  }

  if (content.__typename === "VideoContent") {
    return `${content.duration_seconds}s video`;
  }

  if (content.__typename === "FlashcardContent") {
    return `${content.cards.length} cards`;
  }

  return `${content.body.length} chars article`;
}

export function buildLessonMutationInput(type: LessonType, values: LessonFormValues) {
  const durationMin = numberOrNull(values.duration_min);

  return {
    title: values.title.trim(),
    is_free_preview: values.is_free_preview,
    ...(durationMin !== null ? { duration_min: durationMin } : {}),
    content: buildLessonContentInput(type, values)
  };
}
