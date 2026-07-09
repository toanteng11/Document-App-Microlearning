import { gql } from "@apollo/client";
import { COURSE_CARD_FIELDS } from "./course";
import { CURRENT_USER_FIELDS } from "./user";

export const MESSAGE_FIELDS = gql`
  ${CURRENT_USER_FIELDS}
  ${COURSE_CARD_FIELDS}

  fragment MessageFields on Message {
    _id
    content
    is_read
    moderation_status
    deleted_at
    sent_at
    sender {
      ...CurrentUserFields
    }
    receiver {
      ...CurrentUserFields
    }
    course {
      ...CourseCardFields
    }
  }
`;

export const CONVERSATION_FIELDS = gql`
  ${MESSAGE_FIELDS}

  fragment ConversationFields on Conversation {
    partner {
      ...CurrentUserFields
    }
    course {
      ...CourseCardFields
    }
    last_message {
      ...MessageFields
    }
    unread_count
  }
`;
