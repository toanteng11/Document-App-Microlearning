import type { AuthUser } from "../auth/auth.types";
import type { Course, PaginationInfo } from "../catalog/course.types";

export type EnrollmentStatus = "active" | "completed" | "cancelled";

export type Enrollment = {
  __typename?: "Enrollment";
  _id: string;
  course_id: string;
  learner_id: string;
  learner?: AuthUser;
  course: Course;
  status: EnrollmentStatus;
  progress_percent: number;
  completed_at?: string | null;
  enrolled_at: string;
  last_accessed_at?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type EnrollmentListResult = {
  enrollments: Enrollment[];
  pagination: PaginationInfo;
};

export type EnrollmentStatusTab = EnrollmentStatus;
