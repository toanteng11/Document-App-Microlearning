export const typeDefs = /* GraphQL */ `
  scalar Date
  scalar JSON

  type ServerInfo {
    name: String!
    environment: String!
    requestId: String!
    time: Date!
  }

  type PaginationInfo {
    total: Int!
    page: Int!
    limit: Int!
    totalPages: Int!
    hasNextPage: Boolean!
    hasPrevPage: Boolean!
  }

  input PaginationInput {
    page: Int = 1
    limit: Int = 20
  }

  enum Role {
    admin
    instructor
    learner
  }

  enum CourseLevel {
    beginner
    intermediate
    advanced
  }

  enum CourseStatus {
    draft
    published
    archived
  }

  enum CourseCategory {
    technology
    business
    design
    marketing
    data_science
    language
    personal_development
    other
  }

  enum PriceType {
    free
    paid
    all
  }

  enum LessonType {
    video
    flashcard
    article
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

  type Course {
    _id: ID!
    title: String!
    description: String!
    thumbnail_url: String
    instructor: User!
    price: Float!
    level: CourseLevel!
    category: CourseCategory!
    tags: [String!]!
    status: CourseStatus!
    is_free_preview: Boolean!
    total_lessons: Int!
    total_duration_min: Int!
    enrollment_count: Int!
    sections: [Section!]
    created_at: Date!
    updated_at: Date!
  }

  type Section {
    _id: ID!
    course_id: ID!
    title: String!
    description: String
    order: Int!
    lessons: [Lesson!]
    lesson_count: Int!
    created_at: Date!
    updated_at: Date
  }

  type Lesson {
    _id: ID!
    section_id: ID!
    course_id: ID!
    title: String!
    type: LessonType!
    order: Int!
    is_free_preview: Boolean!
    duration_min: Float
    content: JSON
    created_at: Date!
    updated_at: Date
  }

  type CourseListResult {
    courses: [Course!]!
    pagination: PaginationInfo!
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

  input CreateCourseInput {
    title: String!
    description: String!
    level: CourseLevel!
    category: CourseCategory!
    price: Float = 0
    tags: [String!]
  }

  input UpdateCourseInput {
    title: String
    description: String
    level: CourseLevel
    category: CourseCategory
    price: Float
    tags: [String!]
    thumbnail_url: String
    is_free_preview: Boolean
  }

  input CourseFilterInput {
    search: String
    category: CourseCategory
    level: CourseLevel
    priceType: PriceType = all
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
    getPublishedCourses(filter: CourseFilterInput, pagination: PaginationInput): CourseListResult!
    searchCourses(keyword: String, pagination: PaginationInput): CourseListResult!
    getCourseById(id: ID!): Course
    getMyCourses(status: CourseStatus, pagination: PaginationInput): CourseListResult!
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
    createCourse(input: CreateCourseInput!): Course!
    updateCourse(id: ID!, input: UpdateCourseInput!): Course!
    publishCourse(id: ID!): Course!
    archiveCourse(id: ID!, reason: String): Course!
    createPaymentSession(courseId: ID!): PaymentSession!
    confirmPaymentSession(id: ID!): PaymentResult!
  }
`;
