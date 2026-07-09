import { gql } from "@apollo/client";
import { ENROLLMENT_SUMMARY_FIELDS } from "../fragments/enrollment";

export const CHECK_ENROLLMENT_QUERY = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}

  query CheckEnrollment($courseId: ID!) {
    checkEnrollment(courseId: $courseId) {
      ...EnrollmentSummaryFields
    }
  }
`;

export const GET_MY_ENROLLMENTS_QUERY = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}

  query GetMyEnrollments($status: EnrollmentStatus, $pagination: PaginationInput) {
    getMyEnrollments(status: $status, pagination: $pagination) {
      enrollments {
        ...EnrollmentSummaryFields
      }
      pagination {
        total
        page
        limit
        totalPages
        hasNextPage
        hasPrevPage
      }
    }
  }
`;

export const GET_ENROLLMENT_DETAIL_QUERY = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}

  query GetEnrollmentDetail($id: ID!) {
    getEnrollmentDetail(id: $id) {
      ...EnrollmentSummaryFields
    }
  }
`;
