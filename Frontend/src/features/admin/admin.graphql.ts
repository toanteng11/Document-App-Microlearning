import { gql } from "@apollo/client";
import { COURSE_CARD_FIELDS } from "../../graphql/fragments/course";
import { CURRENT_USER_FIELDS } from "../../graphql/fragments/user";

export const ADMIN_USER_FIELDS = gql`
  ${CURRENT_USER_FIELDS}

  fragment AdminUserFields on User {
    ...CurrentUserFields
  }
`;

export const AUDIT_LOG_FIELDS = gql`
  fragment AuditLogFields on AuditLog {
    _id
    actor {
      _id
      full_name
      email
    }
    actor_id
    action
    target_type
    target_id
    request_id
    ip
    user_agent
    metadata
    created_at
  }
`;

export const PAGINATION_FIELDS = gql`
  fragment PaginationFields on PaginationInfo {
    total
    page
    limit
    totalPages
    hasNextPage
    hasPrevPage
  }
`;

export const COURSE_STATS_FIELDS = gql`
  fragment CourseStatsFields on CourseStats {
    course_id
    enrollment_count
    active_count
    completed_count
    average_progress_percent
    lesson_count
    total_duration_min
  }
`;

export const GET_ADMIN_DASHBOARD_SUMMARY_QUERY = gql`
  ${AUDIT_LOG_FIELDS}

  query GetAdminDashboardSummary {
    getAdminDashboardSummary {
      users {
        total
        active
        inactive
        admin_count
        instructor_count
        learner_count
      }
      courses {
        total
        draft
        published
        archived
        free
        paid
      }
      tickets {
        total
        open
        in_progress
        resolved
        closed
        urgent
      }
      audit {
        total_24h
        recent_logs {
          ...AuditLogFields
        }
      }
    }
  }
`;

export const GET_ALL_USERS_QUERY = gql`
  ${ADMIN_USER_FIELDS}
  ${PAGINATION_FIELDS}

  query GetAllUsers($filter: AdminUserFilterInput, $pagination: PaginationInput) {
    getAllUsers(filter: $filter, pagination: $pagination) {
      users {
        ...AdminUserFields
      }
      pagination {
        ...PaginationFields
      }
    }
  }
`;

export const GET_USER_BY_ID_QUERY = gql`
  ${ADMIN_USER_FIELDS}

  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      ...AdminUserFields
    }
  }
`;

export const UPDATE_USER_ROLE_MUTATION = gql`
  ${ADMIN_USER_FIELDS}

  mutation UpdateUserRole($userId: ID!, $roles: [Role!]!) {
    updateUserRole(userId: $userId, roles: $roles) {
      ...AdminUserFields
    }
  }
`;

export const TOGGLE_USER_ACTIVE_MUTATION = gql`
  ${ADMIN_USER_FIELDS}

  mutation ToggleUserActive($userId: ID!, $isActive: Boolean!) {
    toggleUserActive(userId: $userId, isActive: $isActive) {
      ...AdminUserFields
    }
  }
`;

export const GET_ALL_COURSES_ADMIN_QUERY = gql`
  ${COURSE_CARD_FIELDS}
  ${PAGINATION_FIELDS}

  query GetAllCoursesAdmin($filter: AdminCourseFilterInput, $pagination: PaginationInput) {
    getAllCoursesAdmin(filter: $filter, pagination: $pagination) {
      courses {
        ...CourseCardFields
      }
      pagination {
        ...PaginationFields
      }
    }
  }
`;

export const GET_ADMIN_COURSE_DETAIL_QUERY = gql`
  ${COURSE_CARD_FIELDS}
  ${COURSE_STATS_FIELDS}

  query GetAdminCourseDetail($id: ID!) {
    getCourseById(id: $id) {
      ...CourseCardFields
    }
    getCourseStats(courseId: $id) {
      ...CourseStatsFields
    }
  }
`;

export const ARCHIVE_COURSE_ADMIN_MUTATION = gql`
  ${COURSE_CARD_FIELDS}

  mutation ArchiveCourseAdmin($id: ID!, $reason: String!) {
    archiveCourse(id: $id, reason: $reason) {
      ...CourseCardFields
    }
  }
`;

export const GET_AUDIT_LOGS_QUERY = gql`
  ${AUDIT_LOG_FIELDS}
  ${PAGINATION_FIELDS}

  query GetAuditLogs($filter: AuditLogFilterInput, $pagination: PaginationInput) {
    getAuditLogs(filter: $filter, pagination: $pagination) {
      logs {
        ...AuditLogFields
      }
      pagination {
        ...PaginationFields
      }
    }
  }
`;

export const GET_AUDIT_LOG_BY_ID_QUERY = gql`
  ${AUDIT_LOG_FIELDS}

  query GetAuditLogById($id: ID!) {
    getAuditLogById(id: $id) {
      ...AuditLogFields
    }
  }
`;

