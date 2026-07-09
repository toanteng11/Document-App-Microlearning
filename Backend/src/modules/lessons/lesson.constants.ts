export const LESSON_TYPES = ["video", "flashcard", "article"] as const;

export type LessonType = (typeof LESSON_TYPES)[number];
