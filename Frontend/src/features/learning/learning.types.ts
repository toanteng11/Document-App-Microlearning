import type { CourseLesson, CourseSection } from "../catalog/course.types";
import type { Enrollment } from "../enrollment/enrollment.types";

export type LessonProgressItem = {
  __typename?: "LessonProgressItem";
  _id: string;
  lesson_id: string;
  lesson: CourseLesson;
  is_completed: boolean;
  last_position_sec?: number | null;
  completed_at?: string | null;
  updated_at: string;
};

export type LessonProgressResult = {
  lessonProgress: LessonProgressItem;
  enrollment: Enrollment;
};

export type SectionProgress = {
  __typename?: "SectionProgress";
  section: CourseSection;
  lessons: LessonProgressItem[];
  completed_count: number;
  total_count: number;
};

export type CourseProgressResult = {
  __typename?: "CourseProgressResult";
  enrollment: Enrollment;
  sections: SectionProgress[];
};
