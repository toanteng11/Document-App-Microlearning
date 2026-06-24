import type { AuthUser } from "../auth/auth.types";

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type CourseStatus = "draft" | "published" | "archived";

export type CourseCategory =
  | "technology"
  | "business"
  | "design"
  | "marketing"
  | "data_science"
  | "language"
  | "personal_development"
  | "other";

export type PriceType = "free" | "paid" | "all";

export type PaginationInfo = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type CourseSection = {
  _id: string;
  title: string;
  description?: string | null;
  order: number;
  lesson_count: number;
};

export type Course = {
  _id: string;
  title: string;
  description: string;
  thumbnail_url?: string | null;
  instructor: Pick<AuthUser, "_id" | "full_name" | "email" | "avatar_url">;
  price: number;
  level: CourseLevel;
  category: CourseCategory;
  tags: string[];
  status: CourseStatus;
  is_free_preview: boolean;
  total_lessons: number;
  total_duration_min: number;
  enrollment_count: number;
  sections?: CourseSection[] | null;
  created_at: string;
  updated_at: string;
};

export type CourseListResult = {
  courses: Course[];
  pagination: PaginationInfo;
};

export type CourseFilterInput = {
  search?: string | null;
  category?: CourseCategory | null;
  level?: CourseLevel | null;
  priceType?: PriceType | null;
};

export type PaginationInput = {
  page?: number;
  limit?: number;
};

export type CreateCourseInput = {
  title: string;
  description: string;
  level: CourseLevel;
  category: CourseCategory;
  price: number;
  tags?: string[];
};

export type UpdateCourseInput = Partial<CreateCourseInput> & {
  thumbnail_url?: string | null;
  is_free_preview?: boolean;
};
