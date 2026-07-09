import { gql } from "@apollo/client";
import { LESSON_FIELDS } from "../fragments/lesson";
import { SECTION_FIELDS } from "../fragments/section";

export const CREATE_SECTION_MUTATION = gql`
  ${SECTION_FIELDS}

  mutation CreateSection($input: CreateSectionInput!) {
    createSection(input: $input) {
      ...SectionFields
    }
  }
`;

export const UPDATE_SECTION_MUTATION = gql`
  ${SECTION_FIELDS}

  mutation UpdateSection($id: ID!, $input: UpdateSectionInput!) {
    updateSection(id: $id, input: $input) {
      ...SectionFields
    }
  }
`;

export const REORDER_SECTIONS_MUTATION = gql`
  ${SECTION_FIELDS}

  mutation ReorderSections($courseId: ID!, $sectionIds: [ID!]!) {
    reorderSections(courseId: $courseId, sectionIds: $sectionIds) {
      ...SectionFields
    }
  }
`;

export const DELETE_SECTION_MUTATION = gql`
  mutation DeleteSection($id: ID!) {
    deleteSection(id: $id) {
      success
      message
    }
  }
`;

export const CREATE_LESSON_MUTATION = gql`
  ${LESSON_FIELDS}

  mutation CreateLesson($input: CreateLessonInput!) {
    createLesson(input: $input) {
      ...LessonFields
    }
  }
`;

export const UPDATE_LESSON_MUTATION = gql`
  ${LESSON_FIELDS}

  mutation UpdateLesson($id: ID!, $input: UpdateLessonInput!) {
    updateLesson(id: $id, input: $input) {
      ...LessonFields
    }
  }
`;

export const REORDER_LESSONS_MUTATION = gql`
  ${LESSON_FIELDS}

  mutation ReorderLessons($sectionId: ID!, $lessonIds: [ID!]!) {
    reorderLessons(sectionId: $sectionId, lessonIds: $lessonIds) {
      ...LessonFields
    }
  }
`;

export const DELETE_LESSON_MUTATION = gql`
  mutation DeleteLesson($id: ID!) {
    deleteLesson(id: $id) {
      success
      message
    }
  }
`;
