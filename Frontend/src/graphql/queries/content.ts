import { gql } from "@apollo/client";
import { LESSON_FIELDS } from "../fragments/lesson";
import { SECTION_FIELDS } from "../fragments/section";

export const GET_SECTIONS_BY_COURSE_QUERY = gql`
  ${SECTION_FIELDS}

  query GetSectionsByCourse($courseId: ID!) {
    getSectionsByCourse(courseId: $courseId) {
      ...SectionFields
    }
  }
`;

export const GET_LESSONS_BY_SECTION_QUERY = gql`
  ${LESSON_FIELDS}

  query GetLessonsBySection($sectionId: ID!) {
    getLessonsBySection(sectionId: $sectionId) {
      ...LessonFields
    }
  }
`;

export const GET_LESSON_BY_ID_QUERY = gql`
  ${LESSON_FIELDS}

  query GetLessonById($id: ID!) {
    getLessonById(id: $id) {
      ...LessonFields
    }
  }
`;
