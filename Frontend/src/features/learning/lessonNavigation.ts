import type { CourseLesson, LessonType } from "../catalog/course.types";
import type { CourseProgressResult, LessonProgressItem } from "./learning.types";

export function getLessonPlayerPath(enrollmentId: string, lesson: Pick<CourseLesson, "_id" | "type">) {
  const suffixByType: Record<LessonType, string> = {
    video: "video",
    flashcard: "flashcards",
    article: "article"
  };

  return `/learn/enrollments/${enrollmentId}/lessons/${lesson._id}/${suffixByType[lesson.type]}`;
}

export function flattenProgressLessons(progress: CourseProgressResult): LessonProgressItem[] {
  return progress.sections.flatMap((section) =>
    [...section.lessons].sort((a, b) => a.lesson.order - b.lesson.order)
  );
}

export function findNeighborLessons(progress: CourseProgressResult, lessonId: string) {
  const lessons = flattenProgressLessons(progress);
  const index = lessons.findIndex((item) => item.lesson._id === lessonId);

  return {
    previous: index > 0 ? lessons[index - 1] : null,
    current: index >= 0 ? lessons[index] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null
  };
}
