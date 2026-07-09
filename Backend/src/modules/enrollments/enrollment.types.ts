import type { EnrollmentStatus } from "../../models/Enrollment.model";
import type { PaginationInput, PaginationInfo } from "../courses/course.types";

export type EnrollmentPaginationInput = PaginationInput;

export type EnrollmentListArgs = {
  status?: EnrollmentStatus | null;
  pagination?: EnrollmentPaginationInput | null;
};

export type EnrollmentListResult<TEnrollment> = {
  enrollments: TEnrollment[];
  pagination: PaginationInfo;
};
