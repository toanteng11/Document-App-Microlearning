import { gql } from "@apollo/client";
import { ENROLLMENT_SUMMARY_FIELDS } from "../fragments/enrollment";
import { LESSON_PROGRESS_FIELDS } from "../fragments/progress";

export const UPDATE_VIDEO_POSITION_MUTATION = gql`
  ${LESSON_PROGRESS_FIELDS}

  mutation UpdateVideoPosition($enrollmentId: ID!, $lessonId: ID!, $positionSec: Int!) {
    updateVideoPosition(enrollmentId: $enrollmentId, lessonId: $lessonId, positionSec: $positionSec) {
      ...LessonProgressFields
    }
  }
`;

export const MARK_LESSON_COMPLETE_MUTATION = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}
  ${LESSON_PROGRESS_FIELDS}

  mutation MarkLessonComplete($enrollmentId: ID!, $lessonId: ID!) {
    markLessonComplete(enrollmentId: $enrollmentId, lessonId: $lessonId) {
      lessonProgress {
        ...LessonProgressFields
      }
      enrollment {
        ...EnrollmentSummaryFields
      }
    }
  }
`;
