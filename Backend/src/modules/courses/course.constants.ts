export const COURSE_LEVELS = ["beginner", "intermediate", "advanced"] as const;

export const COURSE_STATUSES = ["draft", "published", "archived"] as const;

export const COURSE_CATEGORIES = [
  "technology",
  "business",
  "design",
  "marketing",
  "data_science",
  "language",
  "personal_development",
  "other"
] as const;

export const PRICE_TYPES = ["free", "paid", "all"] as const;

export type CourseLevel = (typeof COURSE_LEVELS)[number];
export type CourseStatus = (typeof COURSE_STATUSES)[number];
export type CourseCategory = (typeof COURSE_CATEGORIES)[number];
export type PriceType = (typeof PRICE_TYPES)[number];
