import { gql } from "@apollo/client";
import { COURSE_CARD_FIELDS, COURSE_DETAIL_FIELDS } from "../fragments/course";

export const GET_PUBLISHED_COURSES_QUERY = gql`
  ${COURSE_CARD_FIELDS}

  query GetPublishedCourses($filter: CourseFilterInput, $pagination: PaginationInput) {
    getPublishedCourses(filter: $filter, pagination: $pagination) {
      courses {
        ...CourseCardFields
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

export const SEARCH_COURSES_QUERY = gql`
  ${COURSE_CARD_FIELDS}

  query SearchCourses($keyword: String!, $pagination: PaginationInput) {
    searchCourses(keyword: $keyword, pagination: $pagination) {
      courses {
        ...CourseCardFields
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

export const GET_COURSE_DETAIL_QUERY = gql`
  ${COURSE_DETAIL_FIELDS}

  query GetCourseDetail($id: ID!) {
    getCourseById(id: $id) {
      ...CourseDetailFields
    }
  }
`;

export const GET_MY_COURSES_QUERY = gql`
  ${COURSE_CARD_FIELDS}

  query GetMyCourses($status: CourseStatus, $pagination: PaginationInput) {
    getMyCourses(status: $status, pagination: $pagination) {
      courses {
        ...CourseCardFields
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
