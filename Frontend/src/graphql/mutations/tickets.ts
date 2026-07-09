import { gql } from "@apollo/client";
import { SUPPORT_TICKET_FIELDS } from "../fragments/ticket";

export const CREATE_SUPPORT_TICKET_MUTATION = gql`
  ${SUPPORT_TICKET_FIELDS}

  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {
    createSupportTicket(input: $input) {
      ...SupportTicketFields
    }
  }
`;

export const ASSIGN_TICKET_MUTATION = gql`
  ${SUPPORT_TICKET_FIELDS}

  mutation AssignTicket($ticketId: ID!, $assignedTo: ID!) {
    assignTicket(ticketId: $ticketId, assignedTo: $assignedTo) {
      ...SupportTicketFields
    }
  }
`;

export const RESOLVE_TICKET_MUTATION = gql`
  ${SUPPORT_TICKET_FIELDS}

  mutation ResolveTicket($ticketId: ID!) {
    resolveTicket(ticketId: $ticketId) {
      ...SupportTicketFields
    }
  }
`;

export const CLOSE_TICKET_MUTATION = gql`
  ${SUPPORT_TICKET_FIELDS}

  mutation CloseTicket($ticketId: ID!) {
    closeTicket(ticketId: $ticketId) {
      ...SupportTicketFields
    }
  }
`;
