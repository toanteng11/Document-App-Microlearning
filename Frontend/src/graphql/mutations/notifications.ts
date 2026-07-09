import { gql } from "@apollo/client";
import { NOTIFICATION_FIELDS } from "../fragments/notification";

export const MARK_NOTIFICATION_READ_MUTATION = gql`
  ${NOTIFICATION_FIELDS}

  mutation MarkNotificationRead($id: ID!) {
    markNotificationRead(id: $id) {
      ...NotificationFields
    }
  }
`;

export const MARK_ALL_NOTIFICATIONS_READ_MUTATION = gql`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead {
      success
      message
    }
  }
`;
