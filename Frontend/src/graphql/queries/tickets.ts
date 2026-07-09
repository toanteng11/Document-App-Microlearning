import { gql } from "@apollo/client";
import { SUPPORT_TICKET_FIELDS } from "../fragments/ticket";

export const GET_MY_TICKETS_QUERY = gql`
  ${SUPPORT_TICKET_FIELDS}

  query GetMyTickets($pagination: PaginationInput) {
    getMyTickets(pagination: $pagination) {
      tickets {
        ...SupportTicketFields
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

export const GET_TICKET_BY_ID_QUERY = gql`
  ${SUPPORT_TICKET_FIELDS}

  query GetTicketById($id: ID!) {
    getTicketById(id: $id) {
      ...SupportTicketFields
    }
  }
`;

export const GET_ALL_TICKETS_QUERY = gql`
  ${SUPPORT_TICKET_FIELDS}

  query GetAllTickets($filter: TicketFilterInput, $pagination: PaginationInput) {
    getAllTickets(filter: $filter, pagination: $pagination) {
      tickets {
        ...SupportTicketFields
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
