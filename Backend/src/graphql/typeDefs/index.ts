export const typeDefs = /* GraphQL */ `
  scalar Date

  type ServerInfo {
    name: String!
    environment: String!
    requestId: String!
    time: Date!
  }

  enum Role {
    admin
    instructor
    learner
  }

  type User {
    _id: ID!
    full_name: String!
    email: String!
    avatar_url: String
    roles: [Role!]!
    bio: String
    is_active: Boolean!
    created_at: Date!
    updated_at: Date
  }

  type AuthPayload {
    user: User!
    accessToken: String!
  }

  type RefreshTokenPayload {
    accessToken: String!
  }

  type SuccessResponse {
    success: Boolean!
    message: String
  }

  input RegisterInput {
    full_name: String!
    email: String!
    password: String!
  }

  input UpdateMyProfileInput {
    full_name: String
    bio: String
    avatar_url: String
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
    me: User!
    getMyProfile: User!
    getPaymentSession(id: ID!): PaymentSession
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    logout: SuccessResponse!
    refreshToken: RefreshTokenPayload!
    forgotPassword(email: String!): SuccessResponse!
    resetPassword(token: String!, newPassword: String!): SuccessResponse!
    changePassword(currentPassword: String!, newPassword: String!): SuccessResponse!
    updateMyProfile(input: UpdateMyProfileInput!): User!
    createPaymentSession(courseId: ID!): PaymentSession!
    confirmPaymentSession(id: ID!): PaymentResult!
  }
`;
