import { gql } from "@apollo/client";
import { CURRENT_USER_FIELDS } from "./user";

export const SUPPORT_TICKET_FIELDS = gql`
  ${CURRENT_USER_FIELDS}

  fragment SupportTicketFields on SupportTicket {
    _id
    subject
    description
    category
    status
    priority
    resolved_at
    created_at
    updated_at
    created_by {
      ...CurrentUserFields
    }
    assigned_to {
      ...CurrentUserFields
    }
  }
`;
