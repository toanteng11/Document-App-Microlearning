import { gql } from "@apollo/client";
import { COURSE_CARD_FIELDS } from "./course";

export const ENROLLMENT_SUMMARY_FIELDS = gql`
  ${COURSE_CARD_FIELDS}

  fragment EnrollmentSummaryFields on Enrollment {
    _id
    course_id
    learner_id
    status
    progress_percent
    completed_at
    enrolled_at
    last_accessed_at
    created_at
    updated_at
    course {
      ...CourseCardFields
    }
  }
`;
