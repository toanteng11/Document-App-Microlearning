import type { Types } from "mongoose";
import type { EnrollmentDocument } from "../../models/Enrollment.model";
import type { LessonDocument } from "../../models/Lesson.model";
import type { LessonProgressDocument } from "../../models/LessonProgress.model";
import type { SectionDocument } from "../../models/Section.model";

export type LessonProgressView =
  | LessonProgressDocument
  | {
      _id: string;
      lesson_id: Types.ObjectId;
      lesson?: LessonDocument;
      is_completed: boolean;
      last_position_sec: number | null;
      completed_at: Date | null;
      updated_at: Date;
    };

export type SectionProgressView = {
  section: SectionDocument;
  lessons: LessonProgressView[];
  completed_count: number;
  total_count: number;
};

export type CourseProgressResult = {
  enrollment: EnrollmentDocument;
  sections: SectionProgressView[];
};

export type LessonProgressResult = {
  lessonProgress: LessonProgressDocument;
  enrollment: EnrollmentDocument;
};
