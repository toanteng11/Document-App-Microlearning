import { gql } from "@apollo/client";

export const GET_PAYMENT_SESSION_QUERY = gql`
  query GetPaymentSession($id: ID!) {
    getPaymentSession(id: $id) {
      _id
      course_id
      learner_id
      amount
      currency
      status
      expires_at
      paid_at
      course {
        _id
        title
        price
        currency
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
