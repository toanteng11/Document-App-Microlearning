import type { CourseCategory, CourseLevel, CourseStatus, PriceType } from "./course.types";

export const courseLevels: Array<{ value: CourseLevel; label: string }> = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" }
];

export const courseCategories: Array<{ value: CourseCategory; label: string }> = [
  { value: "technology", label: "Technology" },
  { value: "business", label: "Business" },
  { value: "design", label: "Design" },
  { value: "marketing", label: "Marketing" },
  { value: "data_science", label: "Data science" },
  { value: "language", label: "Language" },
  { value: "personal_development", label: "Personal development" },
  { value: "other", label: "Other" }
];

export const priceTypes: Array<{ value: PriceType; label: string }> = [
  { value: "all", label: "All prices" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" }
];

export const courseStatuses: Array<{ value: CourseStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" }
];

export function getCourseLevelLabel(level: CourseLevel): string {
  return courseLevels.find((item) => item.value === level)?.label ?? level;
}

export function getCourseCategoryLabel(category: CourseCategory): string {
  return courseCategories.find((item) => item.value === category)?.label ?? category;
}

export function getCourseStatusLabel(status: CourseStatus): string {
  return courseStatuses.find((item) => item.value === status)?.label ?? status;
}

export function formatCoursePrice(price: number): string {
  if (price <= 0) {
    return "Free";
  }

  return `${price.toLocaleString("vi-VN")} VND`;
}

export function parseTagsInput(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    )
  ].slice(0, 10);
}

export function formatDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) {
    return "No duration yet";
  }

  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
}
