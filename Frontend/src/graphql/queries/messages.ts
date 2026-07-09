import { gql } from "@apollo/client";
import { CONVERSATION_FIELDS, MESSAGE_FIELDS } from "../fragments/message";

export const GET_MY_CONVERSATIONS_QUERY = gql`
  ${CONVERSATION_FIELDS}

  query GetMyConversations {
    getMyConversations {
      ...ConversationFields
    }
  }
`;

export const GET_CONVERSATION_QUERY = gql`
  ${MESSAGE_FIELDS}

  query GetConversation($partnerId: ID!, $courseId: ID!, $pagination: PaginationInput) {
    getConversation(partnerId: $partnerId, courseId: $courseId, pagination: $pagination) {
      messages {
        ...MessageFields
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

export const GET_UNREAD_MESSAGE_COUNT_QUERY = gql`
  query GetUnreadMessageCount {
    getUnreadMessageCount
  }
`;
