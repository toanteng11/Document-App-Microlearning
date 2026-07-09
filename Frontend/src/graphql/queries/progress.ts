import { gql } from "@apollo/client";
import { COURSE_PROGRESS_FIELDS, LESSON_PROGRESS_FIELDS } from "../fragments/progress";

export const GET_COURSE_PROGRESS_QUERY = gql`
  ${COURSE_PROGRESS_FIELDS}

  query GetCourseProgress($enrollmentId: ID!) {
    getCourseProgress(enrollmentId: $enrollmentId) {
      ...CourseProgressFields
    }
  }
`;

export const GET_LESSON_PROGRESS_QUERY = gql`
  ${LESSON_PROGRESS_FIELDS}

  query GetLessonProgress($enrollmentId: ID!, $lessonId: ID!) {
    getLessonProgress(enrollmentId: $enrollmentId, lessonId: $lessonId) {
      ...LessonProgressFields
    }
  }
`;
