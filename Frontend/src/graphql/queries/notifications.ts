import { gql } from "@apollo/client";
import { NOTIFICATION_FIELDS } from "../fragments/notification";

export const GET_MY_NOTIFICATIONS_QUERY = gql`
  ${NOTIFICATION_FIELDS}

  query GetMyNotifications($pagination: PaginationInput) {
    getMyNotifications(pagination: $pagination) {
      notifications {
        ...NotificationFields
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

export const GET_UNREAD_NOTIFICATION_COUNT_QUERY = gql`
  query GetUnreadNotificationCount {
    getUnreadNotificationCount
  }
`;
