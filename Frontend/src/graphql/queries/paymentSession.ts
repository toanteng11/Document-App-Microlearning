import { gql } from "@apollo/client";
import { PAYMENT_SESSION_FIELDS } from "../fragments/payment";

export const GET_PAYMENT_SESSION_QUERY = gql`
  ${PAYMENT_SESSION_FIELDS}

  query GetPaymentSession($id: ID!) {
    getPaymentSession(id: $id) {
      ...PaymentSessionFields
    }
  }
`;
