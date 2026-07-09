import { gql } from "@apollo/client";
import { MESSAGE_FIELDS } from "../fragments/message";

export const SEND_MESSAGE_MUTATION = gql`
  ${MESSAGE_FIELDS}

  mutation SendMessage($receiverId: ID!, $courseId: ID!, $content: String!) {
    sendMessage(receiverId: $receiverId, courseId: $courseId, content: $content) {
      ...MessageFields
    }
  }
`;

export const MARK_MESSAGE_READ_MUTATION = gql`
  ${MESSAGE_FIELDS}

  mutation MarkMessageRead($messageId: ID!) {
    markMessageRead(messageId: $messageId) {
      ...MessageFields
    }
  }
`;
