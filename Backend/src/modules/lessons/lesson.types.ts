import type { LessonType } from "./lesson.constants";

export type FlashcardInput = {
  front: string;
  back: string;
};

export type LessonContentInput = {
  video_url?: string | null;
  thumbnail_url?: string | null;
  duration_seconds?: number | null;
  transcript?: string | null;
  cards?: FlashcardInput[] | null;
  body?: string | null;
  reading_time_min?: number | null;
};

export type VideoLessonContent = {
  video_url: string;
  thumbnail_url: string | null;
  duration_seconds: number;
  transcript: string | null;
};

export type FlashcardLessonContent = {
  cards: FlashcardInput[];
};

export type ArticleLessonContent = {
  body: string;
  reading_time_min: number | null;
};

export type LessonContent = VideoLessonContent | FlashcardLessonContent | ArticleLessonContent;

export type CreateLessonInput = {
  section_id: string;
  title: string;
  type: LessonType;
  is_free_preview?: boolean | null;
  duration_min?: number | null;
  content: LessonContentInput;
};

export type UpdateLessonInput = {
  title?: string | null;
  is_free_preview?: boolean | null;
  duration_min?: number | null;
  content?: LessonContentInput | null;
};
