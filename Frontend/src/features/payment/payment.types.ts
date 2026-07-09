import type { Course } from "../catalog/course.types";
import type { Enrollment } from "../enrollment/enrollment.types";

export type PaymentSessionStatus = "pending" | "paid" | "expired" | "cancelled";

export type PaymentSession = {
  __typename?: "PaymentSession";
  _id: string;
  course_id: string;
  learner_id: string;
  amount: number;
  currency: string;
  status: PaymentSessionStatus;
  expires_at: string;
  paid_at?: string | null;
  course: Course;
  enrollment?: Enrollment | null;
};

export type PaymentResult = {
  session: PaymentSession;
  enrollment: Enrollment;
};
