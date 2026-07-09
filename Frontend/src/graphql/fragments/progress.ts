import { gql } from "@apollo/client";
import { ENROLLMENT_SUMMARY_FIELDS } from "./enrollment";

export const LESSON_PROGRESS_FIELDS = gql`
  fragment LessonProgressFields on LessonProgressItem {
    _id
    lesson_id
    is_completed
    last_position_sec
    completed_at
    updated_at
    lesson {
      _id
      section_id
      course_id
      title
      type
      order
      is_free_preview
      duration_min
      created_at
      updated_at
    }
  }
`;

export const COURSE_PROGRESS_FIELDS = gql`
  ${ENROLLMENT_SUMMARY_FIELDS}
  ${LESSON_PROGRESS_FIELDS}

  fragment CourseProgressFields on CourseProgressResult {
    enrollment {
      ...EnrollmentSummaryFields
    }
    sections {
      section {
        _id
        course_id
        title
        description
        order
        lesson_count
        created_at
        updated_at
      }
      completed_count
      total_count
      lessons {
        ...LessonProgressFields
      }
    }
  }
`;
