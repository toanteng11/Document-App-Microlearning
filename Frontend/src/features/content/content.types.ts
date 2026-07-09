import type {
  ArticleLessonContent,
  CourseLesson,
  CourseSection,
  Flashcard,
  FlashcardLessonContent,
  LessonContent,
  LessonType,
  VideoLessonContent
} from "../catalog/course.types";

export type {
  ArticleLessonContent,
  CourseLesson,
  CourseSection,
  Flashcard,
  FlashcardLessonContent,
  LessonContent,
  LessonType,
  VideoLessonContent
};

export type CreateSectionInput = {
  course_id: string;
  title: string;
  description?: string | null;
};

export type UpdateSectionInput = {
  title?: string;
  description?: string | null;
};

export type LessonContentInput = {
  video_url?: string;
  thumbnail_url?: string | null;
  duration_seconds?: number;
  transcript?: string | null;
  cards?: Flashcard[];
  body?: string;
  reading_time_min?: number | null;
};

export type CreateLessonInput = {
  section_id: string;
  title: string;
  type: LessonType;
  is_free_preview?: boolean;
  duration_min?: number | null;
  content: LessonContentInput;
};

export type UpdateLessonInput = {
  title?: string;
  is_free_preview?: boolean;
  duration_min?: number | null;
  content?: LessonContentInput;
};

export type SuccessResponse = {
  success: boolean;
  message?: string | null;
};
