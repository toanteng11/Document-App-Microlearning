import { gql } from "@apollo/client";
import { COURSE_DETAIL_FIELDS } from "../fragments/course";

export const CREATE_COURSE_MUTATION = gql`
  ${COURSE_DETAIL_FIELDS}

  mutation CreateCourse($input: CreateCourseInput!) {
    createCourse(input: $input) {
      ...CourseDetailFields
    }
  }
`;

export const UPDATE_COURSE_MUTATION = gql`
  ${COURSE_DETAIL_FIELDS}

  mutation UpdateCourse($id: ID!, $input: UpdateCourseInput!) {
    updateCourse(id: $id, input: $input) {
      ...CourseDetailFields
    }
  }
`;

export const PUBLISH_COURSE_MUTATION = gql`
  ${COURSE_DETAIL_FIELDS}

  mutation PublishCourse($id: ID!) {
    publishCourse(id: $id) {
      ...CourseDetailFields
    }
  }
`;

export const ARCHIVE_COURSE_MUTATION = gql`
  ${COURSE_DETAIL_FIELDS}

  mutation ArchiveCourse($id: ID!) {
    archiveCourse(id: $id) {
      ...CourseDetailFields
    }
  }
`;
