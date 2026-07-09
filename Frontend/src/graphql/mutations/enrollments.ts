import { gql } from "@apollo/client";
import { ENROLLMENT_SUMMARY_FIELDS } from "../fragments/enrollment";

export const ENROLL_COURSE_MUTATION = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}

  mutation EnrollCourse($courseId: ID!) {
    enrollCourse(courseId: $courseId) {
      ...EnrollmentSummaryFields
    }
  }
`;

export const CANCEL_ENROLLMENT_MUTATION = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}

  mutation CancelEnrollment($enrollmentId: ID!) {
    cancelEnrollment(enrollmentId: $enrollmentId) {
      ...EnrollmentSummaryFields
    }
  }
`;
