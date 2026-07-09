import { gql } from "@apollo/client";
import { PAYMENT_SESSION_FIELDS } from "../fragments/payment";

export const CREATE_PAYMENT_SESSION_MUTATION = gql`
  ${PAYMENT_SESSION_FIELDS}

  mutation CreatePaymentSession($courseId: ID!) {
    createPaymentSession(courseId: $courseId) {
      ...PaymentSessionFields
    }
  }
`;

export const CONFIRM_PAYMENT_SESSION_MUTATION = gql`
  ${PAYMENT_SESSION_FIELDS}

  mutation ConfirmPaymentSession($id: ID!) {
    confirmPaymentSession(id: $id) {
      session {
        ...PaymentSessionFields
      }
      enrollment {
        ...EnrollmentSummaryFields
      }
    }
  }
`;
