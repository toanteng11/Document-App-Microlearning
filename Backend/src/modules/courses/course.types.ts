import type { CourseCategory, CourseLevel, CourseStatus, PriceType } from "./course.constants";

export type PaginationInput = {
  page?: number | null;
  limit?: number | null;
};

export type PaginationInfo = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type CourseListResult<TCourse> = {
  courses: TCourse[];
  pagination: PaginationInfo;
};

export type CourseFilterInput = {
  search?: string | null;
  category?: CourseCategory | null;
  level?: CourseLevel | null;
  priceType?: PriceType | null;
};

export type CreateCourseInput = {
  title: string;
  description: string;
  level: CourseLevel;
  category: CourseCategory;
  price?: number | null;
  tags?: string[] | null;
};

export type UpdateCourseInput = {
  title?: string | null;
  description?: string | null;
  level?: CourseLevel | null;
  category?: CourseCategory | null;
  price?: number | null;
  tags?: string[] | null;
  thumbnail_url?: string | null;
  is_free_preview?: boolean | null;
};

export type MyCoursesArgs = {
  status?: CourseStatus | null;
  pagination?: PaginationInput | null;
};
