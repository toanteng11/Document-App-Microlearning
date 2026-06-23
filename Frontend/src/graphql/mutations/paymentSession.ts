import { gql } from "@apollo/client";

export const CREATE_PAYMENT_SESSION_MUTATION = gql`
  mutation CreatePaymentSession($courseId: ID!) {
    createPaymentSession(courseId: $courseId) {
      _id
      amount
      currency
      status
      expires_at
      course {
        _id
        title
        price
        currency
      }
    }
  }
`;

export const CONFIRM_PAYMENT_SESSION_MUTATION = gql`
  mutation ConfirmPaymentSession($id: ID!) {
    confirmPaymentSession(id: $id) {
      session {
        _id
        status
        paid_at
        expires_at
        amount
        currency
        course {
          _id
          title
          price
          currency
        }
      }
      enrollment {
        _id
        course_id
        learner_id
        status
        progress_percent
      }
    }
  }
`;
