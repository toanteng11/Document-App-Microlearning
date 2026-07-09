import { gql } from "@apollo/client";

export const NOTIFICATION_FIELDS = gql`
  fragment NotificationFields on Notification {
    _id
    type
    title
    body
    ref_id
    ref_type
    is_read
    read_at
    created_at
  }
`;
