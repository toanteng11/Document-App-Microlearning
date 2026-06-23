export const typeDefs = /* GraphQL */ `
  scalar Date

  type ServerInfo {
    name: String!
    environment: String!
    requestId: String!
    time: Date!
  }

  enum PaymentSessionStatus {
    pending
    paid
    expired
    cancelled
  }

  type CourseSummary {
    _id: ID!
    title: String!
    price: Int!
    currency: String!
  }

  type EnrollmentSummary {
    _id: ID!
    course_id: ID!
    learner_id: ID!
    status: String!
    progress_percent: Int!
  }

  type PaymentSession {
    _id: ID!
    course_id: ID!
    learner_id: ID!
    amount: Int!
    currency: String!
    status: PaymentSessionStatus!
    expires_at: Date!
    paid_at: Date
    created_at: Date!
    updated_at: Date!
    course: CourseSummary!
    enrollment: EnrollmentSummary
  }

  type PaymentResult {
    session: PaymentSession!
    enrollment: EnrollmentSummary!
  }

  type Query {
    serverInfo: ServerInfo!
    getPaymentSession(id: ID!): PaymentSession
  }

  type Mutation {
    createPaymentSession(courseId: ID!): PaymentSession!
    confirmPaymentSession(id: ID!): PaymentResult!
  }
`;
