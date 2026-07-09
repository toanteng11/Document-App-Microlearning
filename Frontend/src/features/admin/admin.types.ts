import type { AuthUser, UserRole } from "../auth/auth.types";
import type {
  Course,
  CourseCategory,
  CourseLevel,
  CourseStatus,
  PaginationInfo
} from "../catalog/course.types";

export type AdminUserFilterInput = {
  search?: string | null;
  role?: UserRole | null;
  is_active?: boolean | null;
};

export type UserListResult = {
  users: AuthUser[];
  pagination: PaginationInfo;
};

export type AdminCourseFilterInput = {
  search?: string | null;
  status?: CourseStatus | null;
  category?: CourseCategory | null;
  level?: CourseLevel | null;
  instructorId?: string | null;
};

export type CourseStats = {
  course_id: string;
  enrollment_count: number;
  active_count: number;
  completed_count: number;
  average_progress_percent: number;
  lesson_count: number;
  total_duration_min: number;
};

export type AuditLog = {
  __typename?: "AuditLog";
  _id: string;
  actor?: Pick<AuthUser, "_id" | "full_name" | "email"> | null;
  actor_id?: string | null;
  action: string;
  target_type: string;
  target_id?: string | null;
  request_id?: string | null;
  ip?: string | null;
  user_agent?: string | null;
  metadata?: unknown | null;
  created_at: string;
};

export type AuditLogFilterInput = {
  actorId?: string | null;
  action?: string | null;
  target_type?: string | null;
  target_id?: string | null;
  date_from?: string | null;
  date_to?: string | null;
};

export type AuditLogListResult = {
  logs: AuditLog[];
  pagination: PaginationInfo;
};

export type AdminDashboardSummary = {
  users: {
    total: number;
    active: number;
    inactive: number;
    admin_count: number;
    instructor_count: number;
    learner_count: number;
  };
  courses: {
    total: number;
    draft: number;
    published: number;
    archived: number;
    free: number;
    paid: number;
  };
  tickets: {
    total: number;
    open: number;
    in_progress: number;
    resolved: number;
    closed: number;
    urgent: number;
  };
  audit: {
    total_24h: number;
    recent_logs: AuditLog[];
  };
};

export type AdminCourseDetailResult = {
  getCourseById: Course | null;
  getCourseStats: CourseStats;
};

export const adminRoleLabels: Record<UserRole, string> = {
  admin: "Admin",
  instructor: "Instructor",
  learner: "Learner"
};

export const auditTargetTypes = [
  "user",
  "course",
  "support_ticket",
  "system",
  "message",
  "notification"
] as const;

