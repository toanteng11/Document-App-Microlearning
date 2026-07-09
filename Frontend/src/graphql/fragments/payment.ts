import { gql } from "@apollo/client";
import { ENROLLMENT_SUMMARY_FIELDS } from "./enrollment";

export const PAYMENT_SESSION_FIELDS = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}

  fragment PaymentSessionFields on PaymentSession {
    _id
    course_id
    learner_id
    amount
    currency
    status
    expires_at
    paid_at
    course {
      ...CourseCardFields
    }
    enrollment {
      ...EnrollmentSummaryFields
    }
  }
`;
