import type { EnrollmentStatus } from "./enrollment.types";

export const enrollmentStatusTabs: Array<{ value: EnrollmentStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" }
];

export function getEnrollmentStatusLabel(status: EnrollmentStatus): string {
  return enrollmentStatusTabs.find((item) => item.value === status)?.label ?? status;
}

export function formatProgressPercent(value: number): string {
  return `${Math.round(value)}%`;
}
